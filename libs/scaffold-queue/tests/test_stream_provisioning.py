"""Stream provisioning happens on first use, not at deploy time (scaffold-5sl).

A cold-started stack has no pre-created JetStream stream: the producer must
create it on first publish and the worker at startup, otherwise publishing
fails and the consumer crash-loops with NotFoundError.
"""

from __future__ import annotations

from typing import cast

import pytest
from nats.js import JetStreamContext
from scaffold_queue.producer import EventProducer


class _FakeJS:
    def __init__(self) -> None:
        self.streams: set[str] = set()
        self.published: list[str] = []

    async def stream_info(self, name: str) -> object:
        if name not in self.streams:
            raise RuntimeError("stream missing")
        return object()

    async def add_stream(self, name: str, subjects: list[str]) -> object:
        self.streams.add(name)
        return object()

    async def publish(
        self, subject: str, data: bytes, headers: dict[str, str] | None = None
    ) -> object:
        self.published.append(subject)
        return type("Ack", (), {"stream": "s", "seq": 1})()


@pytest.mark.asyncio
async def test_publish_provisions_streams_once() -> None:
    js = _FakeJS()
    producer = EventProducer(cast(JetStreamContext, js))

    await producer.publish("events.a", {"x": 1})
    await producer.publish("events.b", {"x": 2})

    assert js.streams == {"events", "events-dlq"}
    assert js.published == ["events.a", "events.b"]


@pytest.mark.asyncio
async def test_ensure_stream_is_idempotent() -> None:
    js = _FakeJS()
    producer = EventProducer(cast(JetStreamContext, js))

    await producer.ensure_stream()
    await producer.ensure_stream()

    assert js.streams == {"events", "events-dlq"}
