"""LokiHandler edge paths: closed loops, lazy client, failing sends, owned-client stop (7.6)."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

import httpx
import pytest
from scaffold_logging.handler import LokiHandler


def _record(message: str = "hello") -> logging.LogRecord:
    return logging.LogRecord("svc", logging.INFO, __file__, 1, message, None, None)


async def _noop_send(payload: dict[str, Any]) -> None:
    return None


async def test_emit_on_a_closed_loop_counts_a_drop() -> None:
    loop = asyncio.new_event_loop()
    loop.close()
    handler = LokiHandler(send=_noop_send)
    handler._loop = loop
    handler.emit(_record())
    assert handler.dropped == 1


async def test_emit_when_the_loop_closes_mid_hand_off_counts_a_drop() -> None:
    class _RacyLoop:
        """Reports open, then fails the hand-off: the loop closed between check and call."""

        def is_closed(self) -> bool:
            return False

        def call_soon_threadsafe(self, *args: Any) -> None:
            raise RuntimeError("Event loop is closed")

    handler = LokiHandler(send=_noop_send)
    handler._loop = _RacyLoop()  # type: ignore[assignment]
    handler.emit(_record())
    assert handler.dropped == 1


async def test_http_send_creates_a_client_lazily_and_posts_the_payload(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    seen: list[str] = []

    def transport(request: httpx.Request) -> httpx.Response:
        seen.append(str(request.url))
        return httpx.Response(204)

    real_client = httpx.AsyncClient

    def factory(**kwargs: Any) -> httpx.AsyncClient:
        return real_client(transport=httpx.MockTransport(transport), **kwargs)

    monkeypatch.setattr(httpx, "AsyncClient", factory)
    handler = LokiHandler(url="http://loki.test/push")
    await handler._http_send({"streams": []})
    client = handler._client
    assert client is not None
    assert seen == ["http://loki.test/push"]
    await client.aclose()


async def test_http_send_raises_on_an_error_status() -> None:
    handler = LokiHandler(url="http://loki.test/push")
    client = httpx.AsyncClient(transport=httpx.MockTransport(lambda request: httpx.Response(500)))
    handler._client = client
    with pytest.raises(httpx.HTTPStatusError):
        await handler._http_send({"streams": []})
    await client.aclose()


async def test_flush_reports_a_failed_send_and_does_not_raise() -> None:
    async def failing(payload: dict[str, Any]) -> None:
        raise RuntimeError("loki down")

    handler = LokiHandler(send=failing)
    await handler._flush([_record()])  # must not raise: logging never crashes the app


async def test_stop_closes_an_owned_client() -> None:
    handler = LokiHandler()
    handler._client = httpx.AsyncClient()
    await handler.stop()
    assert handler._client is None
