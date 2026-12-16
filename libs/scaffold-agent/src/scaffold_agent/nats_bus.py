"""NATS core-subject adapter for the run fanout (scaffold-7xi.9.3).

Harvested from the workflow sample's nats_bus.py (scaffold-ogp.5.3.7) — a pure move: the
connection is injected via ``attach``, so this module imports nothing NATS-specific and
needs no broker. Implements the ``CoreBus`` protocol from scaffold_agent.fanout over a
NATS connection. Run events are published on core subjects and followed by SSE clients;
durable step dispatch stays on JetStream (see worker.py). The connection is attached at
startup, so importing this module or building the app needs no broker.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Any

Callback = Callable[[bytes], Awaitable[None]]


class BusNotConnectedError(RuntimeError):
    """Raised when the bus is used before the lifespan attaches a NATS connection."""


class _NatsSubscription:
    def __init__(self, inner: Any) -> None:
        self._inner = inner

    async def unsubscribe(self) -> None:
        await self._inner.unsubscribe()


class NatsCoreBus:
    def __init__(self) -> None:
        self._nc: Any | None = None

    def attach(self, connection: Any) -> None:
        self._nc = connection

    def detach(self) -> None:
        self._nc = None

    def _require(self) -> Any:
        if self._nc is None:
            raise BusNotConnectedError(
                "NATS connection not attached; the lifespan must start first"
            )
        return self._nc

    async def publish(self, subject: str, payload: bytes) -> None:
        await self._require().publish(subject, payload)

    async def subscribe(self, subject: str, callback: Callback) -> _NatsSubscription:
        async def deliver(msg: Any) -> None:
            # The NATS client calls subscription callbacks with a Msg; the CoreBus contract
            # delivers its payload bytes. Passing the Msg through made every live event raise.
            await callback(msg.data)

        sub = await self._require().subscribe(subject, cb=deliver)
        return _NatsSubscription(sub)
