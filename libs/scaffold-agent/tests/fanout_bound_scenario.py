"""Bounded-live-queue scenarios for the fanout cap, run in a dedicated process (scaffold-7xi.6.5).

``follow`` must buffer at most FOLLOW_QUEUE_MAXSIZE live events and drop-on-full; the store
log recovers any dropped event through replay. The overflow window (a parked follower plus a
publish burst with no suspension points) is only deterministic on a private event loop, so
these scenarios execute under ``asyncio.run`` in their own interpreter invocation rather than
inside a test-runner loop. Usage: ``python fanout_bound_scenario.py bound|recover``.
"""

import asyncio
import sys
from typing import Any

from scaffold_agent.events import RunEvent
from scaffold_agent.fanout import FOLLOW_QUEUE_MAXSIZE, RunFanout, subject_for
from scaffold_agent.store import InMemoryRunStore


class FakeSubscription:
    def __init__(self, bus: "FakeBus", subject: str) -> None:
        self._bus = bus
        self._subject = subject

    async def unsubscribe(self) -> None:
        self._bus.subs.get(self._subject, []).clear()


class FakeBus:
    def __init__(self) -> None:
        self.subs: dict[str, list[Any]] = {}

    async def publish(self, subject: str, payload: bytes) -> None:
        for callback in list(self.subs.get(subject, [])):
            await callback(payload)

    async def subscribe(self, subject: str, callback: Any) -> FakeSubscription:
        self.subs.setdefault(subject, []).append(callback)
        return FakeSubscription(self, subject)


async def _harvest(run_id: str, count: int) -> list[RunEvent]:
    """Append ``count`` events to a throwaway store and hand back the RunEvent objects."""
    store = InMemoryRunStore()
    await store.create_run(run_id, workflow="w")
    events: list[RunEvent] = []
    for i in range(count):
        events.append(await store.append_event(run_id, "token", {"step": "draft", "text": str(i)}))
    return events


async def _burst(fanout: RunFanout, events: list[RunEvent]) -> None:
    """Publish with no suspension points: the cap engages before any consumer can run."""
    for event in events:
        await fanout.publish(event)


async def _await_subscription(bus: FakeBus, run_id: str) -> None:
    """Yield until follow() has registered its bus callback, whatever the tick cadence."""
    subject = subject_for(run_id)
    for _ in range(1000):
        if bus.subs.get(subject):
            return
        await asyncio.sleep(0)
    raise AssertionError(f"follow({run_id!r}) never subscribed")


async def _drain_until_idle(gen: Any, *, idle_timeout: float = 0.2) -> list[int]:
    """Collect every buffered event, then stop when the stream idles."""
    seqs: list[int] = []
    while True:
        try:
            item = await asyncio.wait_for(gen.__anext__(), timeout=idle_timeout)
        except TimeoutError:
            return seqs
        seqs.append(item.seq)


async def bound_scenario() -> None:
    """The (N+1)-th live event is dropped instead of growing the buffer without bound."""
    # Same run id on both store instances: harvested events keep a matching subject so
    # fanout.publish reaches the follower subscribed on the target store.
    events = await _harvest("run-bound", FOLLOW_QUEUE_MAXSIZE + 1)
    store = InMemoryRunStore()
    await store.create_run("run-bound", workflow="w")
    bus = FakeBus()
    fanout = RunFanout(store, bus)

    gen = fanout.follow("run-bound")
    parked = asyncio.create_task(gen.__anext__())
    await _await_subscription(bus, "run-bound")  # registered before any put lands

    await _burst(fanout, events)  # live fills the cap; the (N+1)-th harvested event drops
    first = await asyncio.wait_for(parked, timeout=5.0)
    rest = await _drain_until_idle(gen)
    await gen.aclose()

    delivered = [first.seq, *rest]
    # replay contributes seq 1; live delivers the harvested 2..N+1; the overflow drops
    assert delivered == list(range(1, FOLLOW_QUEUE_MAXSIZE + 2)), delivered[:5]
    print("BOUND_OK", len(delivered))


async def recover_scenario() -> None:
    """A follower connecting after the overflow sees the full log: replay recovers the drop."""
    events = await _harvest("run-recover", FOLLOW_QUEUE_MAXSIZE + 1)
    store = InMemoryRunStore()
    await store.create_run("run-recover", workflow="w")
    for event in events:
        await store.append_event("run-recover", "token", event.model_dump()["payload"])
    bus = FakeBus()
    fanout = RunFanout(store, bus)

    gen = fanout.follow("run-recover")
    parked = asyncio.create_task(gen.__anext__())
    await _await_subscription(bus, "run-recover")

    await _burst(fanout, events)  # the overflow event is dropped; nothing consumes mid-burst
    first = await asyncio.wait_for(parked, timeout=5.0)
    assert first.seq == 1
    await gen.aclose()

    late_gen = fanout.follow("run-recover")
    late_parked = asyncio.create_task(late_gen.__anext__())
    await _await_subscription(bus, "run-recover")
    late_first = await asyncio.wait_for(late_parked, timeout=2.0)
    late_rest = await _drain_until_idle(late_gen, idle_timeout=0.05)
    await late_gen.aclose()
    assert [late_first.seq, *late_rest] == list(range(1, FOLLOW_QUEUE_MAXSIZE + 3))
    print("RECOVER_OK")


def main() -> int:
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    if mode == "bound":
        asyncio.run(bound_scenario())
    elif mode == "recover":
        asyncio.run(recover_scenario())
    else:
        print(f"unknown mode {mode!r}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
