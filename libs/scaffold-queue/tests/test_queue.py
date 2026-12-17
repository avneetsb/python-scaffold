"""Unit tests for scaffold-queue (fake JetStream; no live NATS)."""

import asyncio
from typing import Any, cast

import pytest
from scaffold_queue import EventConsumer, EventProducer


class FakeMsg:
    def __init__(self, data: bytes) -> None:
        self.data = data
        self.acked = False
        self.nacked = False

    async def ack(self) -> None:
        self.acked = True

    async def nak(self, delay: float | None = None) -> None:
        self.nacked = True


class FakeSub:
    def __init__(self, msgs: list[FakeMsg]) -> None:
        self._msgs = msgs
        self.unsubscribed = False

    @property
    def messages(self) -> Any:
        async def gen() -> Any:
            for m in self._msgs:
                yield m

        return gen()

    async def unsubscribe(self) -> None:
        self.unsubscribed = True


class FakeJS:
    def __init__(self, msgs: list[FakeMsg]) -> None:
        self._msgs = msgs
        self.subscribed_with: tuple[str, str] | None = None

    async def subscribe(self, subject: str, durable: str) -> FakeSub:
        self.subscribed_with = (subject, durable)
        return FakeSub(self._msgs)


async def wait_until(cond: Any, max_wait: float = 2.0) -> None:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + max_wait
    while not cond():
        if loop.time() > deadline:
            raise AssertionError("condition not met in time")
        await asyncio.sleep(0.01)


async def test_consumer_acks_on_success() -> None:
    msgs = [FakeMsg(b"one"), FakeMsg(b"two")]
    js = FakeJS(msgs)
    seen: list[bytes] = []

    async def handler(data: bytes) -> None:
        seen.append(data)

    consumer = EventConsumer(cast(Any, js), handler, max_workers=2)
    await consumer.start()
    await wait_until(lambda: all(m.acked for m in msgs))
    await consumer.stop()
    assert sorted(seen) == [b"one", b"two"]
    assert js.subscribed_with == ("events.>", "scaffold-worker")


async def test_consumer_naks_on_handler_error() -> None:
    msgs = [FakeMsg(b"bad")]
    js = FakeJS(msgs)

    async def handler(data: bytes) -> None:
        raise RuntimeError("boom")

    consumer = EventConsumer(cast(Any, js), handler, max_workers=1)
    await consumer.start()
    await wait_until(lambda: msgs[0].nacked)
    await consumer.stop()


async def test_consumer_bounds_concurrency() -> None:
    msgs = [FakeMsg(str(i).encode()) for i in range(10)]
    js = FakeJS(msgs)
    inflight = 0
    peak = 0

    async def handler(data: bytes) -> None:
        nonlocal inflight, peak
        inflight += 1
        peak = max(peak, inflight)
        await asyncio.sleep(0.01)
        inflight -= 1

    consumer = EventConsumer(cast(Any, js), handler, max_workers=3)
    await consumer.start()
    await wait_until(lambda: all(m.acked for m in msgs))
    await consumer.stop()
    assert peak <= 3


def test_consumer_rejects_non_positive_workers() -> None:
    async def handler(data: bytes) -> None:
        return None

    with pytest.raises(ValueError, match="max_workers must be > 0"):
        EventConsumer(cast(Any, FakeJS([])), handler, max_workers=0)


class FakePubAck:
    def __init__(self, seq: int) -> None:
        self.seq = seq


class FakeProducerJS:
    def __init__(self) -> None:
        self.published: list[tuple[str, bytes]] = []
        self.streams: list[str] = []

    async def stream_info(self, name: str) -> None:
        raise RuntimeError("no stream")

    async def add_stream(self, name: str, subjects: list[str]) -> None:
        self.streams.append(name)

    async def publish(self, subject: str, data: bytes) -> FakePubAck:
        self.published.append((subject, data))
        return FakePubAck(len(self.published))


async def test_producer_publishes_json_and_returns_sequence() -> None:
    js = FakeProducerJS()
    producer = EventProducer(cast(Any, js))
    seq = await producer.publish("events.item", {"id": 1})
    assert seq == 1
    subject, data = js.published[0]
    assert subject == "events.item"
    assert b'"id": 1' in data


async def test_producer_ensures_stream_when_missing() -> None:
    js = FakeProducerJS()
    producer = EventProducer(cast(Any, js))
    await producer.ensure_stream()
    assert js.streams == ["events", "events-dlq"]


class _BackoffMsg:
    """Fake JetStream message recording ack/nak/term with the delivery count."""

    def __init__(self, num_delivered: int) -> None:
        from types import SimpleNamespace

        self.data = b"payload"
        self.metadata = SimpleNamespace(num_delivered=num_delivered)
        self.acked = False
        self.naks: list[float | None] = []
        self.terms = 0

    async def ack(self) -> None:
        self.acked = True

    async def nak(self, delay: float | None = None) -> None:
        self.naks.append(delay)

    async def term(self) -> None:
        self.terms += 1


async def test_backoff_redelivers_with_growing_delay_until_max_deliver() -> None:
    """A failing handler is naked with backoff delays, then terminated at max_deliver."""

    from scaffold_queue.consumer import EventConsumer

    async def boom(_: bytes) -> None:
        raise RuntimeError("handler failure")

    consumer = EventConsumer(
        js=cast(Any, _DlqJS()),
        handler=boom,
        max_deliver=3,
        backoff=(1.0, 2.0, 4.0),
    )
    sem = asyncio.Semaphore(1)
    msgs = [_BackoffMsg(n) for n in (1, 2, 3)]
    for msg in msgs:
        await sem.acquire()
        await consumer._handle(msg, sem)

    assert msgs[0].naks == [1.0]
    assert msgs[1].naks == [2.0]
    assert msgs[2].naks == []
    assert msgs[2].terms == 1
    assert all(not m.acked for m in msgs)


class _DlqJS:
    """Fake JetStream context that records dead-letter publishes."""

    def __init__(self) -> None:
        self.published: list[tuple[str, bytes, dict[str, str]]] = []

    async def publish(
        self, subject: str, data: bytes, headers: dict[str, str] | None = None
    ) -> Any:
        self.published.append((subject, data, dict(headers or {})))
        return None


async def test_dlq_publishes_poison_message_then_terms() -> None:
    """Final delivery attempt: payload + error go to <subject>.dlq, then the msg is terminated."""
    from scaffold_queue.consumer import EventConsumer

    async def boom(_: bytes) -> None:
        raise RuntimeError("poison payload")

    js = _DlqJS()
    consumer = EventConsumer(
        js=cast(Any, js),
        handler=boom,
        subject="events.>",
        max_deliver=2,
        backoff=(0.5, 1.0),
    )
    sem = asyncio.Semaphore(1)
    msg = _BackoffMsg(2)
    await sem.acquire()
    await consumer._handle(msg, sem)

    assert msg.terms == 1
    assert msg.naks == []
    assert len(js.published) == 1
    subject, data, headers = js.published[0]
    assert subject == "dlq.events"
    assert data == b"payload"
    assert headers["error"] == "RuntimeError: poison payload"
    assert headers["deliveries"] == "2"


class _FailingDlqJS:
    """Fake JetStream whose dead-letter publish always fails."""

    async def publish(
        self, subject: str, data: bytes, headers: dict[str, str] | None = None
    ) -> Any:
        raise RuntimeError("dlq unavailable")


async def test_dlq_failure_naks_for_retry_and_never_terms() -> None:
    """If the DLQ publish fails the message is naked for retry, not terminated (never dropped)."""
    from scaffold_queue.consumer import EventConsumer

    async def boom(_: bytes) -> None:
        raise RuntimeError("poison payload")

    consumer = EventConsumer(
        js=cast(Any, _FailingDlqJS()),
        handler=boom,
        max_deliver=2,
        backoff=(0.5, 1.0),
    )
    sem = asyncio.Semaphore(1)
    msg = _BackoffMsg(2)
    await sem.acquire()
    await consumer._handle(msg, sem)

    assert msg.terms == 0
    assert msg.naks == [1.0]


class _IdMsg:
    """Fake JetStream message carrying a Nats-Msg-Id header and stream sequence."""

    def __init__(self, msg_id: str, seq: int = 1) -> None:
        from types import SimpleNamespace

        self.data = b"payload"
        self.headers = {"Nats-Msg-Id": msg_id}
        self.metadata = SimpleNamespace(num_delivered=1, sequence=SimpleNamespace(stream=seq))
        self.acked = False
        self.naks: list[float | None] = []
        self.terms = 0

    async def ack(self) -> None:
        self.acked = True

    async def nak(self, delay: float | None = None) -> None:
        self.naks.append(delay)

    async def term(self) -> None:
        self.terms += 1


async def test_idempotent_handler_skips_already_processed_message() -> None:
    """A redelivered message whose id was already processed is acked without running the handler."""
    from scaffold_queue.consumer import EventConsumer, InMemorySeenStore

    calls: list[bytes] = []

    async def handler(data: bytes) -> None:
        calls.append(data)

    store = InMemorySeenStore()
    consumer = EventConsumer(js=cast(Any, _DlqJS()), handler=handler, dedupe=store)
    sem = asyncio.Semaphore(2)
    first = _IdMsg("evt-1")
    again = _IdMsg("evt-1", seq=2)
    await sem.acquire()
    await consumer._handle(first, sem)
    await sem.acquire()
    await consumer._handle(again, sem)

    assert calls == [b"payload"]
    assert first.acked
    assert again.acked


async def test_idempotent_failed_handler_does_not_mark_seen() -> None:
    """A handler failure must not mark the id seen, so the redelivery runs the handler again."""
    from scaffold_queue.consumer import EventConsumer, InMemorySeenStore

    attempts = {"n": 0}

    async def flaky(_: bytes) -> None:
        attempts["n"] += 1
        if attempts["n"] == 1:
            raise RuntimeError("transient")

    store = InMemorySeenStore()
    consumer = EventConsumer(
        js=cast(Any, _DlqJS()),
        handler=flaky,
        dedupe=store,
        max_deliver=5,
        backoff=(0.1,),
    )
    sem = asyncio.Semaphore(2)
    failing = _IdMsg("evt-2")
    retry = _IdMsg("evt-2", seq=2)
    await sem.acquire()
    await consumer._handle(failing, sem)
    await sem.acquire()
    await consumer._handle(retry, sem)

    assert attempts["n"] == 2
    assert retry.acked
    assert store.seen("evt-2")
