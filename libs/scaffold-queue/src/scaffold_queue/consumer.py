"""Bounded JetStream consumer with at-least-once delivery (architecture rule 7)."""

from __future__ import annotations

import asyncio
import contextlib
from collections.abc import Awaitable, Callable, Sequence
from typing import Any

from nats.js import JetStreamContext

EventHandler = Callable[[bytes], Awaitable[None]]

# Redelivery delays in seconds, indexed by attempt number (1-based, clamped to the
# last entry). Chosen so a transient failure recovers quickly while a persistent
# one stops hammering the handler well before max_deliver is reached.
DEFAULT_BACKOFF: tuple[float, ...] = (1.0, 2.0, 5.0, 10.0, 30.0)


class EventConsumer:
    """Subscribes to a JetStream subject and dispatches to a bounded worker pool.

    At-least-once: a message is acked only after the handler returns. A handler
    exception naks the message with a backoff delay so JetStream redelivers it
    later. Once a message has been delivered ``max_deliver`` times it is
    terminated (no further redelivery). Concurrency is bounded by ``max_workers``
    — pool sizes and retry limits are configured, never implicit.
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
        max_deliver: int = 5,
        backoff: Sequence[float] = DEFAULT_BACKOFF,
    ) -> None:
        if max_workers <= 0:
            raise ValueError(f"max_workers must be > 0, got {max_workers}")
        if max_deliver <= 0:
            raise ValueError(f"max_deliver must be > 0, got {max_deliver}")
        if not backoff or any(delay < 0 for delay in backoff):
            raise ValueError("backoff must be a non-empty sequence of non-negative delays")
        self._js = js
        self._handler = handler
        self._stream = stream
        self._subject = subject
        self._durable = durable
        self._max_workers = max_workers
        self._max_deliver = max_deliver
        # Outside the consumed "<stream>.>" filter so dead letters are never redelivered.
        self._dlq_subject = f"dlq.{stream}"
        self._backoff = tuple(backoff)
        self._sub: Any = None
        self._pump: asyncio.Task[None] | None = None
        self._tasks: set[asyncio.Task[None]] = set()
        self._running = False

    @property
    def max_workers(self) -> int:
        return self._max_workers

    @property
    def dlq_subject(self) -> str:
        return self._dlq_subject

    @property
    def max_deliver(self) -> int:
        return self._max_deliver

    def redelivery_delay(self, attempt: int) -> float:
        """Delay before redelivering after the given 1-based failed attempt."""
        index = min(max(attempt, 1), len(self._backoff)) - 1
        return self._backoff[index]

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
        except Exception as exc:
            # num_delivered is 1 on the first delivery; fall back to 1 when the
            # transport does not expose metadata.
            try:
                attempt = int(msg.metadata.num_delivered)
            except Exception:
                attempt = 1
            if attempt < self._max_deliver:
                await msg.nak(delay=self.redelivery_delay(attempt))
            else:
                await self._dead_letter(msg, exc, attempt)
        finally:
            sem.release()

    async def _dead_letter(self, msg: Any, exc: Exception, attempt: int) -> None:
        """Publish a poison message to the DLQ subject, then terminate it.

        If the DLQ publish fails, the message is naked (not terminated) so it is
        retried rather than silently dropped.
        """
        headers = {"error": f"{type(exc).__name__}: {exc}", "deliveries": str(attempt)}
        try:
            await self._js.publish(self._dlq_subject, msg.data, headers=headers)
        except Exception:
            await msg.nak(delay=self.redelivery_delay(attempt))
            return
        await msg.term()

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
