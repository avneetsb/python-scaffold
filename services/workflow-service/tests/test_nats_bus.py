"""NatsCoreBus adapts CoreBus to a NATS connection, no broker needed (scaffold-ogp.5.3.7)."""

from __future__ import annotations

import pytest

from workflow_service.nats_bus import BusNotConnectedError, NatsCoreBus


class _FakeSub:
    def __init__(self) -> None:
        self.unsubscribed = False

    async def unsubscribe(self) -> None:
        self.unsubscribed = True


class _FakeNats:
    def __init__(self) -> None:
        self.published: list[tuple[str, bytes]] = []
        self.sub = _FakeSub()

    async def publish(self, subject: str, payload: bytes) -> None:
        self.published.append((subject, payload))

    async def subscribe(self, subject: str, cb: object) -> _FakeSub:
        return self.sub


async def test_nats_bus_publish_reaches_the_connection() -> None:
    bus = NatsCoreBus()
    fake = _FakeNats()
    bus.attach(fake)
    await bus.publish("run.r1", b"event")
    assert fake.published == [("run.r1", b"event")]


async def test_nats_bus_subscription_unsubscribes() -> None:
    bus = NatsCoreBus()
    fake = _FakeNats()
    bus.attach(fake)

    async def cb(data: bytes) -> None:
        return None

    sub = await bus.subscribe("run.r1", cb)
    await sub.unsubscribe()
    assert fake.sub.unsubscribed is True


async def test_nats_bus_refuses_use_before_attach() -> None:
    with pytest.raises(BusNotConnectedError):
        await NatsCoreBus().publish("run.r1", b"x")
