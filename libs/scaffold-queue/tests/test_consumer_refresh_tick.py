"""The refresh loop re-samples on its interval once started (scaffold-7xi.7.10 coverage repair).

Covers the tick path of EventConsumer._refresh_pending_loop, which the metric tests
(scaffold-7xi.5.3) never reached because they stopped before the first interval fired.
Fake JetStream, no live NATS — mirroring test_consumer_pending_metric.py's fakes.
"""

import asyncio
from typing import Any, cast

from nats.js import JetStreamContext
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
    def __init__(self, pending: int) -> None:
        self._pending = pending
        self.info_calls = 0

    async def subscribe(self, subject: str, durable: str) -> FakeSub:
        return FakeSub()

    async def consumer_info(self, stream: str, durable: str) -> Any:
        self.info_calls += 1
        return FakeConsumerInfo(self._pending)


async def _no_op(data: bytes) -> None:
    """Never called: the tick test delivers no messages."""


async def test_refresh_loop_resamples_on_its_interval() -> None:
    js = FakeJS(4)
    consumer = EventConsumer(
        cast(JetStreamContext, js),
        _no_op,
        durable="w-tick",
        refresh_interval=0.01,
    )
    await consumer.start()
    try:
        assert js.info_calls == 1  # the immediate sample inside start()
        loop = asyncio.get_running_loop()
        deadline = loop.time() + 2.0
        while js.info_calls < 3 and loop.time() < deadline:
            js._pending += 1  # a fresh sample must be observable after each tick
            await asyncio.sleep(0.01)
        assert js.info_calls >= 3, "the refresh loop stopped ticking"
    finally:
        await consumer.stop()
