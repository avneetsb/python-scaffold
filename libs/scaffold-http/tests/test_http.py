"""Unit tests for scaffold-http (mocked transport; no live services)."""

from typing import Any

import httpx
from scaffold_core import PoolConfig
from scaffold_http import HttpClient, create_pooled_client


def handler(request: httpx.Request) -> httpx.Response:
    return httpx.Response(200, json={"echo": request.url.path})


async def test_pooled_client_enforces_limits() -> None:
    client = create_pooled_client(PoolConfig(name="http", max_size=9))
    try:
        pool: Any = client._transport._pool
        assert pool._max_connections == 9
        assert pool._max_keepalive_connections == 9
    finally:
        await client.aclose()


async def test_http_client_get_and_post_json() -> None:
    transport = httpx.MockTransport(handler)
    client = httpx.AsyncClient(transport=transport)
    http = HttpClient(client)
    resp = await http.get("http://svc.test/ping")
    assert resp.json() == {"echo": "/ping"}
    resp = await http.post_json("http://svc.test/items", {"a": 1})
    assert resp.status_code == 200
    await http.aclose()


async def test_from_config_uses_pooled_limits() -> None:
    http = HttpClient.from_config(PoolConfig(name="http", max_size=4))
    try:
        pool: Any = http._client._transport._pool
        assert pool._max_connections == 4
    finally:
        await http.aclose()


async def _no_sleep(_: float) -> None:
    return None


async def test_retry_get_recovers_from_transient_connect_error() -> None:
    """An idempotent GET retries a transport error and returns the later success."""
    import httpx
    from scaffold_http.client import HttpClient

    calls = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        if calls["n"] == 1:
            raise httpx.ConnectError("transient", request=request)
        return httpx.Response(200, json={"ok": True})

    client = HttpClient(
        httpx.AsyncClient(transport=httpx.MockTransport(handler)),
        max_retries=2,
        backoff_base=0.0,
        sleep=_no_sleep,
    )
    resp = await client.get("http://test/items")
    assert resp.status_code == 200
    assert calls["n"] == 2
    await client.aclose()


async def test_retry_never_repeats_non_idempotent_post() -> None:
    """POST is not retried even on a 503: one attempt, the 503 is returned."""
    import httpx
    from scaffold_http.client import HttpClient

    calls = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        return httpx.Response(503)

    client = HttpClient(
        httpx.AsyncClient(transport=httpx.MockTransport(handler)),
        max_retries=2,
        backoff_base=0.0,
        sleep=_no_sleep,
    )
    resp = await client.post_json("http://test/items", {"x": 1})
    assert resp.status_code == 503
    assert calls["n"] == 1
    await client.aclose()


async def test_retry_gives_up_after_max_retries() -> None:
    """A persistent transport failure is retried exactly max_retries times, then raised."""
    import httpx
    import pytest
    from scaffold_http.client import HttpClient

    calls = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        raise httpx.ConnectError("down", request=request)

    client = HttpClient(
        httpx.AsyncClient(transport=httpx.MockTransport(handler)),
        max_retries=2,
        backoff_base=0.0,
        sleep=_no_sleep,
    )
    with pytest.raises(httpx.ConnectError):
        await client.get("http://test/items")
    assert calls["n"] == 3
    await client.aclose()
