"""Bounded JetStream consumer with at-least-once delivery (architecture rule 7)."""

from __future__ import annotations

import asyncio
import contextlib
from collections.abc import Awaitable, Callable
from typing import Any

from nats.js import JetStreamContext

EventHandler = Callable[[bytes], Awaitable[None]]


class EventConsumer:
    """Subscribes to a JetStream subject and dispatches to a bounded worker pool.

    At-least-once: a message is acked only after the handler returns; a handler
    exception naks the message so JetStream redelivers it. Concurrency is
    bounded by ``max_workers`` — pool sizes are configured, never implicit.
    """

    def __init__(
        self,
        js: JetStreamContext,
        handler: EventHandler,
        *,
        stream: str = "events",
        subject: str = "events.>",
        durable: str = "scaffold-worker",
        max_workers: int = 4,
    ) -> None:
        if max_workers <= 0:
            raise ValueError(f"max_workers must be > 0, got {max_workers}")
        self._js = js
        self._handler = handler
        self._stream = stream
        self._subject = subject
        self._durable = durable
        self._max_workers = max_workers
        self._sub: Any = None
        self._pump: asyncio.Task[None] | None = None
        self._tasks: set[asyncio.Task[None]] = set()
        self._running = False

    @property
    def max_workers(self) -> int:
        return self._max_workers

    async def start(self) -> None:
        """Subscribe and begin dispatching messages."""
        self._sub = await self._js.subscribe(self._subject, durable=self._durable)
        self._running = True
        self._pump = asyncio.create_task(self._pump_messages())

    async def _pump_messages(self) -> None:
        sem = asyncio.Semaphore(self._max_workers)
        async for msg in self._sub.messages:
            if not self._running:
                break
            await sem.acquire()
            task = asyncio.create_task(self._handle(msg, sem))
            self._tasks.add(task)
            task.add_done_callback(self._tasks.discard)

    async def _handle(self, msg: Any, sem: asyncio.Semaphore) -> None:
        try:
            await self._handler(msg.data)
            await msg.ack()
        except Exception:
            await msg.nak()
        finally:
            sem.release()

    async def stop(self) -> None:
        """Stop dispatching and wait for in-flight handlers to finish."""
        self._running = False
        if self._pump is not None:
            self._pump.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._pump
            self._pump = None
        if self._tasks:
            await asyncio.gather(*self._tasks, return_exceptions=True)
            self._tasks.clear()
        if self._sub is not None:
            await self._sub.unsubscribe()
            self._sub = None
