"""Consumer backlog metric samples consumer_info on a bounded interval (scaffold-7xi.5.3).

Fake JetStream, no live NATS — mirroring tests/test_queue.py's fakes. The first
sample happens inside start(), so assertions need no sleeps; the loop cadence is
covered by the interval validation and the stop-cancellation test.
"""

from typing import Any, cast

import pytest
from nats.js import JetStreamContext
from prometheus_client import REGISTRY
from scaffold_queue import EventConsumer


class FakeConsumerInfo:
    def __init__(self, num_pending: int) -> None:
        self.num_pending = num_pending


class FakeSub:
    def __init__(self) -> None:
        self.unsubscribed = False

    @property
    def messages(self) -> Any:
        async def gen() -> Any:
            empty: list[Any] = []
            for m in empty:
                yield m

        return gen()

    async def unsubscribe(self) -> None:
        self.unsubscribed = True


class FakeJS:
    def __init__(self, pending: int | Exception) -> None:
        self._pending = pending
        self.info_calls = 0

    async def subscribe(self, subject: str, durable: str) -> FakeSub:
        return FakeSub()

    async def consumer_info(self, stream: str, durable: str) -> Any:
        self.info_calls += 1
        if isinstance(self._pending, Exception):
            raise self._pending
        return FakeConsumerInfo(self._pending)


def _samples(durable: str) -> float:
    for metric in REGISTRY.collect():
        if metric.name == "queue_consumer_pending":
            for sample in metric.samples:
                if sample.labels.get("consumer") == durable:
                    return float(sample.value)
    raise AssertionError(f"no queue_consumer_pending sample for {durable!r}")


async def _no_op(data: bytes) -> None:
    """Never called: the metric tests deliver no messages."""


def _consumer(js: FakeJS, durable: str, **kwargs: Any) -> EventConsumer:
    return EventConsumer(cast(JetStreamContext, js), _no_op, durable=durable, **kwargs)


async def test_start_samples_pending_immediately() -> None:
    consumer = _consumer(FakeJS(17), "w-immediate")
    await consumer.start()
    try:
        assert _samples("w-immediate") == 17.0
    finally:
        await consumer.stop()


async def test_each_durable_carries_its_own_label() -> None:
    first = _consumer(FakeJS(3), "w-one")
    second = _consumer(FakeJS(9), "w-two")
    await first.start()
    await second.start()
    try:
        assert _samples("w-one") == 3.0
        assert _samples("w-two") == 9.0
    finally:
        await first.stop()
        await second.stop()


async def test_refresh_failure_keeps_running_and_skips_the_sample() -> None:
    js = FakeJS(RuntimeError("metadata blip"))
    consumer = _consumer(js, "w-blip")
    await consumer.start()  # the first sample fails internally; start must not raise
    try:
        assert js.info_calls == 1
        js._pending = 5
        await consumer._refresh_pending_once()
        assert _samples("w-blip") == 5.0
    finally:
        await consumer.stop()


async def test_stop_cancels_the_refresh_task() -> None:
    consumer = _consumer(FakeJS(1), "w-cancel", refresh_interval=3600.0)
    await consumer.start()
    task = consumer._pending_task
    assert task is not None
    assert not task.done()
    await consumer.stop()
    assert task.done()


async def test_zero_interval_is_rejected() -> None:
    with pytest.raises(ValueError, match="refresh_interval"):
        _consumer(FakeJS(1), "w-zero", refresh_interval=0.0)
