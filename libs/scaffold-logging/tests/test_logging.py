"""Unit tests for the async Loki handler (fake sink; no live Loki)."""

import asyncio
import logging
from typing import Any

import pytest
from scaffold_logging import LokiHandler


async def test_handler_batches_and_ships_records() -> None:
    sent: list[dict[str, Any]] = []

    async def send(payload: dict[str, Any]) -> None:
        sent.append(payload)

    handler = LokiHandler(send=send, batch_size=10, flush_interval=0.02, labels={"app": "test"})
    logger = logging.getLogger("scaffold-test-logging")
    logger.handlers = [handler]
    logger.setLevel(logging.INFO)
    logger.propagate = False

    handler.start()
    for i in range(25):
        logger.info("record %d", i)
    await asyncio.sleep(0.15)
    await handler.stop()

    assert sent, "handler shipped nothing"
    lines = [v[1] for payload in sent for v in payload["streams"][0]["values"]]
    assert len(lines) == 25
    assert lines[0] == "record 0"
    last_stream = sent[-1]["streams"][0]
    assert last_stream["stream"]["job"] == "scaffold"
    assert last_stream["stream"]["app"] == "test"
    # Loki values are [nanosecond timestamp, line] string pairs.
    assert all(isinstance(v[0], str) and v[0].isdigit() for v in last_stream["values"])


async def test_handler_drops_when_queue_full() -> None:
    async def send(payload: dict[str, Any]) -> None:
        raise AssertionError("should not send")

    handler = LokiHandler(send=send, batch_size=1000, queue_maxsize=2)
    # Background task not started: the queue fills and drops.
    record = logging.LogRecord("t", logging.INFO, __file__, 1, "msg", (), None)
    handler.emit(record)
    handler.emit(record)
    handler.emit(record)
    assert handler.dropped == 1


def test_handler_rejects_non_positive_limits() -> None:
    with pytest.raises(ValueError, match="must be > 0"):
        LokiHandler(batch_size=0)
    with pytest.raises(ValueError, match="must be > 0"):
        LokiHandler(queue_maxsize=0)
