"""Live event fan-out over NATS core with store replay (scaffold-ogp.4.5.2).

Each appended event is published to ``runs.<id>.events``. A late subscriber subscribes first
(so live events buffer), replays the persisted log, then follows live events, merged by
``seq``: duplicates are dropped and gaps are filled from the store. Tests use an in-memory
core bus, so no broker is needed.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator, Awaitable, Callable
from typing import Any

from scaffold_agent.fanout import RunFanout, subject_for
from scaffold_agent.store import InMemoryRunStore


class FakeSubscription:
    def __init__(
        self, bus: FakeBus, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> None:
        self._bus = bus
        self._subject = subject
        self._callback = callback

    async def unsubscribe(self) -> None:
        self._bus.subs[self._subject].remove(self._callback)


class FakeBus:
    def __init__(self) -> None:
        self.subs: dict[str, list[Callable[[bytes], Awaitable[None]]]] = {}
        self.subjects: list[str] = []

    async def publish(self, subject: str, payload: bytes) -> None:
        self.subjects.append(subject)
        for callback in list(self.subs.get(subject, [])):
            await callback(payload)

    async def subscribe(
        self, subject: str, callback: Callable[[bytes], Awaitable[None]]
    ) -> FakeSubscription:
        self.subs.setdefault(subject, []).append(callback)
        return FakeSubscription(self, subject, callback)


async def _take(stream: AsyncIterator[Any], count: int) -> list[Any]:
    out: list[Any] = []
    async for item in stream:
        out.append(item)
        if len(out) == count:
            break
    return out


async def _append_and_publish(
    store: InMemoryRunStore, fanout: RunFanout, run_id: str, token: str
) -> None:
    event = await store.append_event(run_id, "token", {"step": "draft", "text": token})
    await fanout.publish(event)


async def test_fanout_publishes_each_event_to_the_run_subject() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    await _append_and_publish(store, fanout, "run-1", "a")
    assert subject_for("run-1") == "runs.run-1.events"
    assert bus.subjects == ["runs.run-1.events"]


async def test_fanout_late_subscriber_replays_then_follows_live_events() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    await _append_and_publish(store, fanout, "run-1", "a")
    await _append_and_publish(store, fanout, "run-1", "b")

    stream = fanout.follow("run-1")
    first_two = await _take(stream, 3)
    assert [e.seq for e in first_two] == [1, 2, 3]

    await _append_and_publish(store, fanout, "run-1", "c")
    more = await _take(stream, 1)
    assert [e.seq for e in more] == [4]
    assert more[0].model_dump()["payload"]["text"] == "c"


async def test_fanout_events_appended_during_replay_are_neither_lost_nor_duplicated() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    for token in ("a", "b", "c"):
        await _append_and_publish(store, fanout, "run-1", token)

    stream = fanout.follow("run-1")
    seen = [await stream.__anext__()]
    # A write lands while the follower is still draining its replay.
    await _append_and_publish(store, fanout, "run-1", "d")
    seen.extend(await _take(stream, 4))
    await stream.aclose()

    assert [e.seq for e in seen] == [1, 2, 3, 4, 5]


async def test_fanout_after_seq_skips_events_the_client_already_has() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    for token in ("a", "b", "c"):
        await _append_and_publish(store, fanout, "run-1", token)

    replayed = await _take(fanout.follow("run-1", after_seq=2), 2)
    assert [e.seq for e in replayed] == [3, 4]


async def test_fanout_gap_in_live_delivery_is_filled_from_the_store() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    stream = fanout.follow("run-1")
    task = asyncio.create_task(_take(stream, 3))
    await asyncio.sleep(0)

    first = await store.append_event("run-1", "token", {"step": "draft", "text": "a"})
    second = await store.append_event("run-1", "token", {"step": "draft", "text": "b"})
    third = await store.append_event("run-1", "token", {"step": "draft", "text": "c"})
    # Only the third event reaches the bus; the second was lost in transit.
    await fanout.publish(first)
    await fanout.publish(third)

    seen = await asyncio.wait_for(task, timeout=2.0)
    assert [e.seq for e in seen] == [1, 2, 3]
    assert seen[2].model_dump()["payload"]["text"] == second.model_dump()["payload"]["text"] == "b"


async def test_fanout_subscription_is_released_when_the_follower_stops() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    stream = fanout.follow("run-1")
    await _take(stream, 1)
    await stream.aclose()
    assert bus.subs.get("runs.run-1.events", []) == []


async def test_fanout_malformed_bus_payload_is_dropped_and_the_stream_survives() -> None:
    store = InMemoryRunStore()
    bus = FakeBus()
    fanout = RunFanout(store, bus)
    await store.create_run("run-1", workflow="w")
    stream = fanout.follow("run-1")
    task = asyncio.create_task(_take(stream, 2))
    await asyncio.sleep(0)

    await bus.publish(subject_for("run-1"), b"{not json")
    event = await store.append_event("run-1", "token", {"step": "draft", "text": "a"})
    await fanout.publish(event)

    seen = await asyncio.wait_for(task, timeout=2.0)
    assert [e.seq for e in seen] == [1, 2]
