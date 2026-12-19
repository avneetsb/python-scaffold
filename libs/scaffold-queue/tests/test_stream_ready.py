"""EventProducer.stream_ready answers the queue readiness probe.

The rendered service's /health/ready must degrade to 503 while JetStream is
unreachable, which needs a probe that never raises: stream_ready reports True
only when the stream is reachable and False for any connection failure.
"""

from __future__ import annotations

from typing import cast

import pytest
from nats.js import JetStreamContext
from scaffold_queue.producer import EventProducer


class _FakeJs:
    """JetStream stand-in: either answers stream_info or fails like a dead server."""

    def __init__(self, fail: bool) -> None:
        self.fail = fail

    async def stream_info(self, name: str) -> object:
        if self.fail:
            raise ConnectionError("nats down")
        return object()


@pytest.mark.asyncio
async def test_stream_ready_true_when_stream_reachable() -> None:
    producer = EventProducer(cast(JetStreamContext, _FakeJs(False)))
    assert await producer.stream_ready() is True


@pytest.mark.asyncio
async def test_stream_ready_false_when_nats_unreachable() -> None:
    producer = EventProducer(cast(JetStreamContext, _FakeJs(True)))
    assert await producer.stream_ready() is False
