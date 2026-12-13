"""FakeProducer records publishes and returns increasing sequences (scaffold-7xi.2.15)."""

from __future__ import annotations

import asyncio

from scaffold_service.testing import FakeProducer


def test_testkit_fake_producer_records_publishes_in_order() -> None:
    producer = FakeProducer()

    async def run() -> list[int]:
        await producer.ensure_stream(["events.>"])
        first = await producer.publish("events.created", {"id": 1})
        second = await producer.publish("events.updated", {"id": 1})
        return [first, second]

    assert asyncio.run(run()) == [1, 2]
    assert producer.streams_ensured == 1
    assert producer.published == [
        ("events.created", {"id": 1}),
        ("events.updated", {"id": 1}),
    ]
