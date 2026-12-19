"""Bounded JetStream consumer with at-least-once delivery (architecture rule 7)."""

from __future__ import annotations

import asyncio
import contextlib
from collections import OrderedDict
from collections.abc import Awaitable, Callable, Sequence
from typing import Any, Protocol

from nats.js import JetStreamContext
from prometheus_client import Gauge
from scaffold_core.correlation import (
    CORRELATION_HEADER,
    bind_correlation_id,
    is_valid_correlation_id,
)

EventHandler = Callable[[bytes], Awaitable[None]]

# Redelivery delays in seconds, indexed by attempt number (1-based, clamped to the
# last entry). Chosen so a transient failure recovers quickly while a persistent
# one stops hammering the handler well before max_deliver is reached.
DEFAULT_BACKOFF: tuple[float, ...] = (1.0, 2.0, 5.0, 10.0, 30.0)


QUEUE_CONSUMER_PENDING = Gauge(
    "queue_consumer_pending",
    "Messages pending delivery for a JetStream consumer, refreshed on a bounded interval.",
    ["consumer"],
)


class SeenStore(Protocol):
    """Records which message ids have been processed successfully."""

    def seen(self, msg_id: str) -> bool: ...

    def mark(self, msg_id: str) -> None: ...


class InMemorySeenStore:
    """Bounded in-process dedupe store; evicts the oldest id past ``max_size``.

    Per-process only: a restart forgets ids. Use a shared store for multi-replica
    deduplication.
    """

    def __init__(self, *, max_size: int = 100_000) -> None:
        if max_size <= 0:
            raise ValueError(f"max_size must be > 0, got {max_size}")
        self._max_size = max_size
        self._ids: OrderedDict[str, None] = OrderedDict()

    def seen(self, msg_id: str) -> bool:
        return msg_id in self._ids

    def mark(self, msg_id: str) -> None:
        self._ids[msg_id] = None
        self._ids.move_to_end(msg_id)
        while len(self._ids) > self._max_size:
            self._ids.popitem(last=False)


class EventConsumer:
    """Subscribes to a JetStream subject and dispatches to a bounded worker pool.

    At-least-once: a message is acked only after the handler returns. A handler
    exception naks the message with a backoff delay so JetStream redelivers it
    later. Once a message has been delivered ``max_deliver`` times it is
    published to the DLQ subject and terminated. If a ``dedupe`` store is given,
    an id is marked seen only after its handler succeeds, so a failed attempt is
    retried rather than skipped. Concurrency is bounded by ``max_workers`` — pool
    sizes and retry limits are configured, never implicit.

    Redelivery never drops a message: the server subscription sets no
    ``max_deliver`` cap, so termination is decided only by the application
    threshold above, and a failed DLQ publish naks for retry.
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
        dedupe: SeenStore | None = None,
        refresh_interval: float = 15.0,
    ) -> None:
        if max_workers <= 0:
            raise ValueError(f"max_workers must be > 0, got {max_workers}")
        if max_deliver <= 0:
            raise ValueError(f"max_deliver must be > 0, got {max_deliver}")
        if not backoff or any(delay < 0 for delay in backoff):
            raise ValueError("backoff must be a non-empty sequence of non-negative delays")
        if refresh_interval <= 0:
            raise ValueError(f"refresh_interval must be > 0, got {refresh_interval}")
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
        self._dedupe = dedupe
        self._refresh_interval = refresh_interval
        self._sub: Any = None
        self._pump: asyncio.Task[None] | None = None
        self._pending_task: asyncio.Task[None] | None = None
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
        await self._refresh_pending_once()
        self._pending_task = asyncio.create_task(self._refresh_pending_loop())

    async def _refresh_pending_once(self) -> None:
        """Sample consumer_info into the gauge once; transient failures are skipped."""
        try:
            info = await self._js.consumer_info(self._stream, self._durable)
        except Exception:  # noqa: BLE001  # metadata blip must not kill dispatch
            # A metadata blip must never kill dispatch: the gauge keeps its last
            # value and the next tick retries.
            return
        pending = info.num_pending
        QUEUE_CONSUMER_PENDING.labels(self._durable).set(pending if pending is not None else 0)

    async def _refresh_pending_loop(self) -> None:
        while True:
            await asyncio.sleep(self._refresh_interval)
            if not self._running:
                return
            await self._refresh_pending_once()

    async def _pump_messages(self) -> None:
        sem = asyncio.Semaphore(self._max_workers)
        async for msg in self._sub.messages:
            if not self._running:
                break
            await sem.acquire()
            task = asyncio.create_task(self._handle(msg, sem))
            self._tasks.add(task)
            task.add_done_callback(self._tasks.discard)

    @staticmethod
    def _message_id(msg: Any) -> str | None:
        """Prefer the publisher's Nats-Msg-Id header; fall back to the stream sequence."""
        headers = getattr(msg, "headers", None)
        if headers:
            value = headers.get("Nats-Msg-Id")
            if value:
                return str(value)
        try:
            return str(msg.metadata.sequence.stream)
        except (AttributeError, TypeError):
            return None

    async def _run_handler(self, msg: Any) -> None:
        """Run the handler with the message's correlation id bound, when it carries one."""
        cid = _correlation_of(msg)
        if cid is None:
            await self._handler(msg.data)
            return
        with bind_correlation_id(cid):
            await self._handler(msg.data)

    async def _handle(self, msg: Any, sem: asyncio.Semaphore) -> None:
        msg_id = self._message_id(msg) if self._dedupe is not None else None
        try:
            if msg_id is not None and self._dedupe is not None and self._dedupe.seen(msg_id):
                await msg.ack()
                return
            await self._run_handler(msg)
            if msg_id is not None and self._dedupe is not None:
                self._dedupe.mark(msg_id)
            await msg.ack()
        except Exception as exc:  # noqa: BLE001  # dispatch failure retries/DLQs
            # num_delivered is 1 on the first delivery; fall back to 1 when the
            # transport does not expose metadata.
            try:
                attempt = int(msg.metadata.num_delivered)
            except (AttributeError, TypeError, ValueError):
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
        except Exception:  # noqa: BLE001  # DLQ publish fallback re-naks the message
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
        if self._pending_task is not None:
            self._pending_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._pending_task
            self._pending_task = None
        if self._tasks:
            await asyncio.gather(*self._tasks, return_exceptions=True)
            self._tasks.clear()
        if self._sub is not None:
            await self._sub.unsubscribe()
            self._sub = None


def _correlation_of(msg: Any) -> str | None:
    headers = getattr(msg, "headers", None)
    if not headers:
        return None
    value = headers.get(CORRELATION_HEADER)
    if value is None:
        return None
    candidate = str(value)
    return candidate if is_valid_correlation_id(candidate) else None
