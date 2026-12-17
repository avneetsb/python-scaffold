"""Live event fan-out over NATS core with store replay (scaffold-ogp.4.5.2).

``RunFanout.publish`` sends an appended event to ``runs.<id>.events`` on a core bus.
``RunFanout.follow`` gives a subscriber the full history: it subscribes first so live events
buffer while the store is read, replays persisted events after ``after_seq``, then follows
live events. Live events are merged by ``seq``: a duplicate is dropped, and a gap is filled
from the store, which already holds every event before it was published. The bus is a
protocol, so the NATS core client binds here and tests use an in-memory bus. The live
buffer is bounded (``FOLLOW_QUEUE_MAXSIZE``): overflow drops are safe because the store log
recovers them.
"""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncGenerator, Awaitable, Callable
from typing import Any, Protocol

from scaffold_agent.events import RunEvent, dump_event, parse_event
from scaffold_agent.store import RunStore


def subject_for(run_id: str) -> str:
    return f"runs.{run_id}.events"


# Cap on the per-follower live buffer. Overflow drops are safe by design: the store holds
# every event, so the replay/gap-fill path recovers anything the live queue discarded.
FOLLOW_QUEUE_MAXSIZE = 256


class Subscription(Protocol):
    async def unsubscribe(self) -> None: ...


class CoreBus(Protocol):
    async def publish(self, subject: str, payload: bytes) -> None: ...

    async def subscribe(
        self, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> Subscription: ...


EventStream = AsyncGenerator[RunEvent, None]


class RunFanout:
    def __init__(self, store: RunStore, bus: CoreBus) -> None:
        self._store = store
        self._bus = bus

    async def publish(self, event: RunEvent) -> None:
        await self._bus.publish(subject_for(event.run_id), dump_event(event).encode())

    # C901 accepted: replay, gap-fill and the live queue interleave over one cursor.
    async def follow(self, run_id: str, *, after_seq: int = 0) -> EventStream:  # noqa: C901

        live: asyncio.Queue[RunEvent] = asyncio.Queue(maxsize=FOLLOW_QUEUE_MAXSIZE)

        async def on_message(data: bytes) -> None:
            # A malformed live message is dropped, not raised into the bus callback. The
            # store holds every event, so the gap-fill path recovers anything that was lost.
            try:
                event = parse_event(json.loads(data))
            except ValueError:
                return
            try:
                live.put_nowait(event)
            except asyncio.QueueFull:
                # A stalled follower must not grow memory without bound; the store log
                # recovers the dropped event on replay.
                return

        subscription: Any = await self._bus.subscribe(subject_for(run_id), on_message)
        try:
            last = after_seq
            for event in await self._store.events(run_id):
                if event.seq > last:
                    yield event
                    last = event.seq
            while True:
                event = await live.get()
                if event.seq <= last:
                    continue
                if event.seq > last + 1:
                    for missing in await self._store.events(run_id):
                        if last < missing.seq < event.seq:
                            yield missing
                            last = missing.seq
                yield event
                last = event.seq
        finally:
            await subscription.unsubscribe()
