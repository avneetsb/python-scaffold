"""Correlation id over NATS headers: producer sets it, consumer restores it (scaffold-ogp.5.1.2).

An event-driven hop keeps the id of the request that caused it. The producer copies the bound
correlation id into the message headers. The consumer reads the header and binds it while the
handler runs, so the handler (and anything it logs or calls) sees the originating id.
"""

from __future__ import annotations

import asyncio
from types import SimpleNamespace
from typing import Any, cast

from scaffold_core.correlation import bind_correlation_id, current_correlation_id
from scaffold_queue.consumer import EventConsumer
from scaffold_queue.producer import EventProducer


class _RecordingJS:
    def __init__(self) -> None:
        self.published: list[dict[str, Any]] = []

    async def publish(self, subject: str, data: bytes, headers: Any = None) -> SimpleNamespace:
        self.published.append({"subject": subject, "data": data, "headers": headers})
        return SimpleNamespace(seq=len(self.published))

    async def stream_info(self, name: str) -> object:
        return object()

    async def add_stream(self, name: str, subjects: list[str]) -> object:
        return object()


class _Msg:
    def __init__(self, data: bytes, headers: dict[str, str] | None) -> None:
        self.data = data
        self.headers = headers
        self.metadata = SimpleNamespace(num_delivered=1, sequence=SimpleNamespace(stream=1))

    async def ack(self) -> None:
        return None


async def test_correlation_roundtrip_producer_to_consumer_handler() -> None:
    js = _RecordingJS()
    producer = EventProducer(cast(Any, js))
    with bind_correlation_id("req-42"):
        await producer.publish("events.run.created", {"run": "r1"})

    sent = js.published[0]["headers"]
    assert sent is not None
    assert sent["X-Correlation-ID"] == "req-42"

    seen: list[str | None] = []

    async def handler(data: bytes) -> None:
        seen.append(current_correlation_id())

    consumer = EventConsumer(cast(Any, js), handler)
    msg = _Msg(js.published[0]["data"], sent)
    await consumer._handle(msg, asyncio.Semaphore(1))
    assert seen == ["req-42"]
    assert current_correlation_id() is None, "the binding must not leak past the handler"


async def test_correlation_roundtrip_message_without_header_leaves_context_unbound() -> None:
    seen: list[str | None] = []

    async def handler(data: bytes) -> None:
        seen.append(current_correlation_id())

    consumer = EventConsumer(cast(Any, _RecordingJS()), handler)
    await consumer._handle(_Msg(b"{}", None), asyncio.Semaphore(1))
    assert seen == [None]
