"""JetStream dispatch adapter: step.requested events with dedupe and a DLQ failure path
(scaffold-ogp.4.4.5).

Tests run against a fake JetStream, so no broker is needed. Transient failures nak with the
consumer's backoff; a message that exhausts max_deliver goes to the DLQ subject, and the
dead-letter handler then marks the run failed.
"""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator, Callable
from types import SimpleNamespace
from typing import Any, cast

from scaffold_agent.dispatch import (
    StepDispatcher,
    dead_letter_handler,
    encode_step_request,
)
from scaffold_agent.store import InMemoryRunStore
from scaffold_agent.workflow import Workflow
from scaffold_queue.consumer import EventConsumer, InMemorySeenStore


class FakeMsg:
    def __init__(self, data: bytes, *, msg_id: str | None = None, delivered: int = 1) -> None:
        self.data = data
        self.headers = {"Nats-Msg-Id": msg_id} if msg_id else None
        self.metadata = SimpleNamespace(num_delivered=delivered, sequence=SimpleNamespace(stream=1))
        self.acked = False
        self.nak_delay: float | None = None
        self.terminated = False

    async def ack(self) -> None:
        self.acked = True

    async def nak(self, delay: float | None = None) -> None:
        self.nak_delay = delay

    async def term(self) -> None:
        self.terminated = True


class FakeSub:
    def __init__(self) -> None:
        self._queue: asyncio.Queue[FakeMsg | None] = asyncio.Queue()
        self.unsubscribed = False

    async def feed(self, msg: FakeMsg) -> None:
        await self._queue.put(msg)

    @property
    def messages(self) -> AsyncIterator[FakeMsg]:
        async def gen() -> AsyncIterator[FakeMsg]:
            while True:
                item = await self._queue.get()
                if item is None:
                    return
                yield item

        return gen()

    async def unsubscribe(self) -> None:
        self.unsubscribed = True
        await self._queue.put(None)


class FakeJS:
    def __init__(self) -> None:
        self.sub = FakeSub()
        self.published: list[tuple[str, bytes, Any]] = []

    async def subscribe(self, subject: str, durable: str | None = None) -> FakeSub:
        return self.sub

    async def publish(self, subject: str, data: bytes, headers: Any = None) -> SimpleNamespace:
        self.published.append((subject, data, headers))
        return SimpleNamespace(seq=len(self.published))


async def _settle(predicate: Callable[[], bool], limit: float = 2.0) -> None:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + limit
    while not predicate():
        if loop.time() > deadline:
            raise AssertionError("condition not reached in time")
        await asyncio.sleep(0.01)


def _workflow(ran: list[str], *, fail_times: int = 0) -> Workflow:
    wf = Workflow("dispatch")
    remaining = {"n": fail_times}

    @wf.step("fetch")
    async def fetch() -> None:
        if remaining["n"] > 0:
            remaining["n"] -= 1
            raise RuntimeError("upstream flaky")
        ran.append("fetch")

    return wf


async def _prepare(wf: Workflow, store: InMemoryRunStore, run_id: str) -> None:
    await store.create_run(run_id, workflow=wf.name)


async def test_dispatch_step_request_runs_the_step_and_records_success() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran)
    await _prepare(wf, store, "run-1")
    js = FakeJS()
    consumer = EventConsumer(cast(Any, js), StepDispatcher(wf, store, owner="worker-a").handle)
    await consumer.start()
    await js.sub.feed(FakeMsg(encode_step_request("run-1", "fetch")))
    await _settle(lambda: ran == ["fetch"])
    await consumer.stop()

    types = [e.type for e in await store.events("run-1")]
    assert types == ["run.created", "step.started", "step.succeeded"]


async def test_dispatch_duplicate_delivery_runs_the_step_once() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran)
    await _prepare(wf, store, "run-1")
    js = FakeJS()
    consumer = EventConsumer(
        cast(Any, js),
        StepDispatcher(wf, store, owner="worker-a").handle,
        dedupe=InMemorySeenStore(),
    )
    await consumer.start()
    data = encode_step_request("run-1", "fetch")
    await js.sub.feed(FakeMsg(data, msg_id="msg-1"))
    await _settle(lambda: ran == ["fetch"])
    duplicate = FakeMsg(data, msg_id="msg-1")
    await js.sub.feed(duplicate)
    await _settle(lambda: duplicate.acked)
    await consumer.stop()

    assert ran == ["fetch"], "the duplicate must be acked without running the step again"


async def test_dispatch_transient_failure_naks_with_backoff_and_is_retried() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran, fail_times=1)
    await _prepare(wf, store, "run-1")
    js = FakeJS()
    consumer = EventConsumer(cast(Any, js), StepDispatcher(wf, store, owner="worker-a").handle)
    await consumer.start()
    first = FakeMsg(encode_step_request("run-1", "fetch"), delivered=1)
    await js.sub.feed(first)
    await _settle(lambda: first.nak_delay is not None)
    assert first.acked is False
    assert first.nak_delay == consumer.redelivery_delay(1)

    retry = FakeMsg(encode_step_request("run-1", "fetch"), delivered=2)
    await js.sub.feed(retry)
    await _settle(lambda: ran == ["fetch"])
    await consumer.stop()

    assert retry.acked is True
    succeeded = [e.type for e in await store.events("run-1")].count("step.succeeded")
    assert succeeded == 1


async def test_dispatch_exhausted_message_goes_to_dlq_and_marks_run_failed() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran, fail_times=10)
    await _prepare(wf, store, "run-1")
    js = FakeJS()
    consumer = EventConsumer(
        cast(Any, js),
        StepDispatcher(wf, store, owner="worker-a").handle,
        max_deliver=2,
    )
    await consumer.start()
    poison = FakeMsg(encode_step_request("run-1", "fetch"), delivered=2)
    await js.sub.feed(poison)
    await _settle(lambda: poison.terminated)
    await consumer.stop()

    subject, data, headers = js.published[-1]
    assert subject == consumer.dlq_subject == "dlq.events"
    assert headers["deliveries"] == "2"

    await dead_letter_handler(store)(data)
    last = (await store.events("run-1"))[-1]
    assert last.type == "run.failed"
    assert "dead-lettered" in last.payload.error
    assert "fetch" in last.payload.error


async def test_dispatch_step_already_completed_is_acked_without_rerun() -> None:
    store = InMemoryRunStore()
    ran: list[str] = []
    wf = _workflow(ran)
    await _prepare(wf, store, "run-1")
    dispatcher = StepDispatcher(wf, store, owner="worker-a")
    await dispatcher.handle(encode_step_request("run-1", "fetch"))
    assert ran == ["fetch"]

    await dispatcher.handle(encode_step_request("run-1", "fetch"))
    assert ran == ["fetch"], "a completed step must not run again"


async def test_dispatch_request_for_an_unknown_step_is_refused_loudly() -> None:
    store = InMemoryRunStore()
    wf = _workflow([])
    await _prepare(wf, store, "run-1")
    dispatcher = StepDispatcher(wf, store, owner="worker-a")
    try:
        request = {"type": "step.requested", "run_id": "run-1", "step": "nope"}
        await dispatcher.handle(json.dumps(request).encode())
    except KeyError as exc:
        assert "nope" in str(exc)
    else:
        raise AssertionError("an unknown step must raise, not be silently acked")


async def test_dispatch_malformed_request_is_a_loud_value_error() -> None:
    store = InMemoryRunStore()
    wf = _workflow([])
    await _prepare(wf, store, "run-1")
    dispatcher = StepDispatcher(wf, store, owner="worker-a")
    for raw in (b"{not json", b"[1, 2]", b'{"type": "step.requested"}'):
        try:
            await dispatcher.handle(raw)
        except ValueError as exc:
            assert "malformed" in str(exc) or "expected" in str(exc)
        else:
            raise AssertionError(f"malformed request {raw!r} must raise ValueError")
