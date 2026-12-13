"""Drop accounting: the on_drop callback runs per dropped record and cannot break logging."""

from __future__ import annotations

import logging

from scaffold_logging import LokiHandler


def _record(i: int) -> logging.LogRecord:
    return logging.LogRecord("t", logging.INFO, __file__, 1, f"msg {i}", None, None)


async def _send(payload: dict[str, object]) -> None:
    return None


def test_drop_without_callback_is_counted() -> None:
    handler = LokiHandler(send=_send, queue_maxsize=1)
    for i in range(3):
        handler.emit(_record(i))
    assert handler.dropped == 2


def test_drop_callback_runs_once_per_dropped_record() -> None:
    calls: list[int] = []
    handler = LokiHandler(send=_send, queue_maxsize=1, on_drop=lambda: calls.append(1))
    for i in range(4):
        handler.emit(_record(i))
    assert handler.dropped == 3
    assert len(calls) == 3


def test_drop_callback_that_raises_does_not_break_logging() -> None:
    def broken() -> None:
        raise RuntimeError("metric backend down")

    handler = LokiHandler(send=_send, queue_maxsize=1, on_drop=broken)
    for i in range(3):
        handler.emit(_record(i))  # must not raise
    assert handler.dropped == 2
