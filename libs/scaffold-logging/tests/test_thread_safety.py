"""LokiHandler.emit is safe from threads other than the handler's loop (scaffold-7xi.4.1)."""

from __future__ import annotations

import asyncio
import logging
import threading
from typing import Any

from scaffold_logging.handler import LokiHandler

THREADS = 4
PER_THREAD = 2000


def _record(i: int) -> logging.LogRecord:
    return logging.LogRecord("t", logging.INFO, __file__, 1, f"msg {i}", None, None)


def _join_all(threads: list[threading.Thread]) -> None:
    for thread in threads:
        thread.join()


async def _produce_from_threads(handler: LokiHandler) -> None:
    def produce(offset: int) -> None:
        for i in range(PER_THREAD):
            handler.emit(_record(offset + i))

    threads = [threading.Thread(target=produce, args=(t * PER_THREAD,)) for t in range(THREADS)]
    for thread in threads:
        thread.start()
    await asyncio.to_thread(_join_all, threads)
    # Records handed to the loop with call_soon_threadsafe land on the next loop turns.
    await asyncio.sleep(0.05)


def test_logging_emit_from_threads_loses_nothing_when_queue_is_large() -> None:
    delivered: list[int] = []

    async def send(payload: dict[str, Any]) -> None:
        delivered.extend(range(len(payload["streams"][0]["values"])))

    async def main() -> LokiHandler:
        handler = LokiHandler(send=send, batch_size=50, flush_interval=0.01, queue_maxsize=100_000)
        handler.start()
        await _produce_from_threads(handler)
        await handler.stop()
        return handler

    handler = asyncio.run(main())
    assert handler.dropped == 0
    assert len(delivered) == THREADS * PER_THREAD


def test_logging_emit_from_threads_counts_drops_when_queue_is_small() -> None:
    delivered: list[int] = []

    async def send(payload: dict[str, Any]) -> None:
        delivered.extend(range(len(payload["streams"][0]["values"])))

    async def main() -> LokiHandler:
        handler = LokiHandler(send=send, batch_size=10, flush_interval=0.01, queue_maxsize=50)
        handler.start()
        await _produce_from_threads(handler)
        await handler.stop()
        return handler

    handler = asyncio.run(main())
    # Every record is either delivered or counted; none is lost silently or double-counted.
    assert len(delivered) + handler.dropped == THREADS * PER_THREAD


def test_logging_emit_before_start_is_buffered_and_drained_on_start() -> None:
    delivered: list[int] = []

    async def send(payload: dict[str, Any]) -> None:
        delivered.extend(range(len(payload["streams"][0]["values"])))

    handler = LokiHandler(send=send, batch_size=10, flush_interval=0.01, queue_maxsize=10)
    handler.emit(_record(0))
    assert handler.dropped == 0

    async def main() -> None:
        handler.start()
        await handler.stop()

    asyncio.run(main())
    assert len(delivered) == 1
