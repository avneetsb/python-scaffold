"""NatsCoreBus adapts CoreBus to a NATS connection, no broker needed (scaffold-7xi.9.3).

Harvested from the workflow sample's test_nats_bus.py (scaffold-ogp.5.3.7); only the import
repoints to the lib module.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable

import pytest
from scaffold_agent.nats_bus import BusNotConnectedError, NatsCoreBus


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


class _Msg:
    def __init__(self, data: bytes) -> None:
        self.data = data


class _DeliveringNats(_FakeNats):
    def __init__(self) -> None:
        super().__init__()
        self.delivered: Callable[[_Msg], Awaitable[None]] | None = None

    async def subscribe(self, subject: str, cb: object) -> _FakeSub:
        self.delivered = cb  # type: ignore[assignment]
        return self.sub


async def test_subscription_callback_receives_the_message_bytes() -> None:
    bus = NatsCoreBus()
    fake = _DeliveringNats()
    bus.attach(fake)
    received: list[bytes] = []

    async def cb(data: bytes) -> None:
        received.append(data)

    await bus.subscribe("runs.r1.events", cb)
    # The NATS client hands the subscription callback a Msg, never raw bytes.
    assert fake.delivered is not None
    await fake.delivered(_Msg(b'{"type":"step.started"}'))
    assert received == [b'{"type":"step.started"}']
