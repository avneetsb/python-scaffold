"""SSE response helper: heartbeat, disconnect handling and Last-Event-ID (scaffold-ogp.4.5.1).

Services stream run events to clients. The helper emits heartbeat comments while a source is
idle so proxies keep the connection open, stops and closes the source when the client goes
away, and passes ``Last-Event-ID`` to the source factory so a reconnecting client resumes.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from typing import Any

import httpx
from fastapi import FastAPI, Request
from scaffold_service.sse import SSEEvent, format_event, sse_response, sse_stream


def test_sse_format_event_carries_id_event_and_multiline_data() -> None:
    frame = format_event("line one\nline two", event="token", event_id="7")
    assert frame == "id: 7\nevent: token\ndata: line one\ndata: line two\n\n"


def test_sse_format_event_without_optional_fields_is_data_only() -> None:
    assert format_event("hello") == "data: hello\n\n"


async def _events(*items: SSEEvent) -> AsyncIterator[SSEEvent]:
    for item in items:
        yield item


async def test_sse_stream_yields_frames_then_ends_with_the_source() -> None:
    frames = [
        frame
        async for frame in sse_stream(
            _events(SSEEvent(data="a", event_id="1"), SSEEvent(data="b", event_id="2")),
            heartbeat_seconds=5.0,
        )
    ]
    assert frames == [
        "id: 1\ndata: a\n\n",
        "id: 2\ndata: b\n\n",
    ]


async def test_sse_stream_emits_heartbeat_while_the_source_is_idle() -> None:
    async def slow() -> AsyncIterator[SSEEvent]:
        await asyncio.sleep(0.15)
        yield SSEEvent(data="late")

    frames = [frame async for frame in sse_stream(slow(), heartbeat_seconds=0.02)]
    assert ": heartbeat\n\n" in frames
    assert frames[-1] == "data: late\n\n"


async def test_sse_stream_stops_and_closes_the_source_on_disconnect() -> None:
    closed = {"flag": False}

    async def endless() -> AsyncIterator[SSEEvent]:
        try:
            index = 0
            while True:
                index += 1
                yield SSEEvent(data=str(index))
                await asyncio.sleep(0)
        finally:
            closed["flag"] = True

    disconnected = {"now": False}

    async def is_disconnected() -> bool:
        return disconnected["now"]

    frames: list[str] = []
    async for frame in sse_stream(
        endless(), heartbeat_seconds=5.0, is_disconnected=is_disconnected
    ):
        frames.append(frame)
        if len(frames) == 3:
            disconnected["now"] = True

    assert len(frames) == 3
    assert closed["flag"], "the source must be closed when the client disconnects"


async def test_sse_response_passes_last_event_id_to_the_source_factory() -> None:
    seen: dict[str, Any] = {}

    def factory(last_event_id: str | None) -> AsyncIterator[SSEEvent]:
        seen["last"] = last_event_id
        return _events(SSEEvent(data="resumed", event_id="11"))

    app = FastAPI()

    @app.get("/runs/stream")
    async def stream(request: Request) -> Any:
        return sse_response(factory, last_event_id=request.headers.get("last-event-id"))

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/runs/stream", headers={"Last-Event-ID": "10"})

    assert seen["last"] == "10"
    assert response.headers["content-type"].startswith("text/event-stream")
    assert response.headers["cache-control"] == "no-cache"
    assert "data: resumed" in response.text
