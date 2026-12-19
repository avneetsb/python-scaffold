"""Streaming chat completions: SSE parsing into typed deltas (LLM client design).

Streams are fed through httpx.MockTransport; no live endpoint or key is needed.
"""

from __future__ import annotations

import json
from collections.abc import AsyncIterator, Iterable
from typing import Any

import httpx
import pytest
from scaffold_agent.llm_client import LLMClient, LLMSettings, LLMStreamError, StreamDelta


def _settings() -> LLMSettings:
    return LLMSettings(base_url="http://llm.test/v1", api_key="sk-test", model="qwen-test")


def _chunk(content: str | None, finish: str | None = None) -> str:
    delta: dict[str, Any] = {} if content is None else {"content": content}
    body = {"choices": [{"index": 0, "delta": delta, "finish_reason": finish}]}
    return f"data: {json.dumps(body)}\n\n"


def _sse_response(parts: Iterable[str]) -> httpx.Response:
    return httpx.Response(
        200,
        headers={"content-type": "text/event-stream"},
        content="".join(parts).encode(),
    )


async def _collect(stream: AsyncIterator[StreamDelta]) -> list[StreamDelta]:
    return [delta async for delta in stream]


async def test_stream_yields_typed_text_deltas_until_done() -> None:
    body = [
        _chunk("Hel"),
        _chunk("lo"),
        _chunk(None, finish="stop"),
        "data: [DONE]\n\n",
    ]
    client = LLMClient(
        _settings(),
        transport=httpx.MockTransport(lambda request: _sse_response(body)),
    )
    deltas = await _collect(client.chat_stream([{"role": "user", "content": "hi"}]))
    await client.aclose()

    assert all(isinstance(d, StreamDelta) for d in deltas)
    assert [d.text for d in deltas if d.text] == ["Hel", "lo"]
    assert deltas[-1].finish_reason == "stop"


async def test_stream_ignores_comments_blank_lines_and_content_after_done() -> None:
    body = [
        ": keep-alive\n\n",
        _chunk("a"),
        "\n",
        "data: [DONE]\n\n",
        _chunk("never seen"),
    ]
    client = LLMClient(
        _settings(),
        transport=httpx.MockTransport(lambda request: _sse_response(body)),
    )
    deltas = await _collect(client.chat_stream([{"role": "user", "content": "hi"}]))
    await client.aclose()

    assert [d.text for d in deltas] == ["a"]


async def test_stream_sends_stream_flag_and_bearer_auth() -> None:
    seen: dict[str, Any] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["body"] = json.loads(request.content)
        seen["auth"] = request.headers["authorization"]
        return _sse_response([_chunk("x"), "data: [DONE]\n\n"])

    client = LLMClient(_settings(), transport=httpx.MockTransport(handler))
    await _collect(client.chat_stream([{"role": "user", "content": "hi"}]))
    await client.aclose()

    assert seen["body"]["stream"] is True
    assert seen["auth"] == "Bearer sk-test"


async def test_stream_mid_stream_error_raises_typed_error() -> None:
    body = [
        _chunk("partial"),
        'data: {"error": {"message": "context length exceeded"}}\n\n',
        _chunk("never seen"),
    ]
    client = LLMClient(
        _settings(),
        transport=httpx.MockTransport(lambda request: _sse_response(body)),
    )
    received: list[str] = []

    async def _consume() -> None:
        async for delta in client.chat_stream([{"role": "user", "content": "hi"}]):
            received.append(delta.text)  # noqa: PERF401  # list must exist after the raise

    with pytest.raises(LLMStreamError, match="context length exceeded"):
        await _consume()
    await client.aclose()

    assert received == ["partial"]


async def test_stream_cancellation_closes_the_underlying_response() -> None:
    closed = {"flag": False}

    class TrackedBody(httpx.AsyncByteStream):
        async def __aiter__(self) -> AsyncIterator[bytes]:
            yield _chunk("one").encode()
            yield _chunk("two").encode()
            yield _chunk("three").encode()
            yield b"data: [DONE]\n\n"

        async def aclose(self) -> None:
            closed["flag"] = True

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, stream=TrackedBody())

    client = LLMClient(_settings(), transport=httpx.MockTransport(handler))
    stream = client.chat_stream([{"role": "user", "content": "hi"}])
    first = await stream.__anext__()
    await stream.aclose()
    await client.aclose()

    assert first.text == "one"
    assert closed["flag"], "breaking out of the stream must close the HTTP response"


async def test_stream_malformed_json_event_raises_typed_error() -> None:
    body = [_chunk("ok"), "data: {not json\n\n", _chunk("never seen")]
    client = LLMClient(
        _settings(),
        transport=httpx.MockTransport(lambda request: _sse_response(body)),
    )
    with pytest.raises(LLMStreamError, match="malformed stream event"):
        await _collect(client.chat_stream([{"role": "user", "content": "hi"}]))
    await client.aclose()
