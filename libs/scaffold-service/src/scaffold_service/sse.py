"""SSE response helper (scaffold-ogp.4.5.1).

``sse_stream`` turns an async source of ``SSEEvent`` into SSE frames. While the source is idle
it emits a heartbeat comment every ``heartbeat_seconds``, so proxies keep the connection open.
The pending ``__anext__`` is kept across heartbeats and never cancelled, so no event is lost.
When the client disconnects the stream stops and the source is closed. ``sse_response`` wraps
the stream in a ``StreamingResponse`` and passes ``Last-Event-ID`` to a source factory, so a
reconnecting client resumes from where it left off.
"""

from __future__ import annotations

import asyncio
import contextlib
from collections.abc import AsyncIterator, Awaitable, Callable
from dataclasses import dataclass
from typing import Any

from fastapi.responses import StreamingResponse

HEARTBEAT_FRAME = ": heartbeat\n\n"
DEFAULT_HEARTBEAT_SECONDS = 15.0


@dataclass(frozen=True)
class SSEEvent:
    data: str
    event: str | None = None
    event_id: str | None = None


def format_event(data: str, *, event: str | None = None, event_id: str | None = None) -> str:
    lines: list[str] = []
    if event_id is not None:
        lines.append(f"id: {event_id}")
    if event is not None:
        lines.append(f"event: {event}")
    lines.extend(f"data: {line}" for line in data.split("\n"))
    return "\n".join(lines) + "\n\n"


async def sse_stream(
    source: AsyncIterator[SSEEvent],
    *,
    heartbeat_seconds: float = DEFAULT_HEARTBEAT_SECONDS,
    is_disconnected: Callable[[], Awaitable[bool]] | None = None,
) -> AsyncIterator[str]:
    iterator = source.__aiter__()
    pending: asyncio.Future[SSEEvent] | None = None
    try:
        while True:
            if is_disconnected is not None and await is_disconnected():
                return
            if pending is None:
                pending = asyncio.ensure_future(iterator.__anext__())
            done, _ = await asyncio.wait({pending}, timeout=heartbeat_seconds)
            if not done:
                yield HEARTBEAT_FRAME
                continue
            finished, pending = pending, None
            try:
                event = finished.result()
            except StopAsyncIteration:
                return
            yield format_event(event.data, event=event.event, event_id=event.event_id)
    finally:
        if pending is not None:
            pending.cancel()
            with contextlib.suppress(asyncio.CancelledError, StopAsyncIteration):
                await pending
        close: Any = getattr(source, "aclose", None)
        if close is not None:
            await close()


def sse_response(
    source_factory: Callable[[str | None], AsyncIterator[SSEEvent]],
    *,
    last_event_id: str | None = None,
    heartbeat_seconds: float = DEFAULT_HEARTBEAT_SECONDS,
    is_disconnected: Callable[[], Awaitable[bool]] | None = None,
) -> StreamingResponse:
    source = source_factory(last_event_id)
    return StreamingResponse(
        sse_stream(
            source,
            heartbeat_seconds=heartbeat_seconds,
            is_disconnected=is_disconnected,
        ),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
