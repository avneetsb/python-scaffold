"""Async, non-blocking Loki logging handler (architecture rule 6).

Log records are buffered in a bounded queue and shipped to Loki in batches by
a background task. ``emit`` never performs IO, so logging cannot block the
request path; when the queue is full records are dropped and counted.
"""

from __future__ import annotations

import asyncio
import contextlib
import logging
from collections.abc import Awaitable, Callable
from typing import Any

import httpx

SendFn = Callable[[dict[str, Any]], Awaitable[None]]


class LokiHandler(logging.Handler):
    """Buffers log records and ships them to Loki in batches, off the hot path."""

    def __init__(
        self,
        *,
        url: str = "http://localhost:3100/loki/api/v1/push",
        labels: dict[str, str] | None = None,
        send: SendFn | None = None,
        client: httpx.AsyncClient | None = None,
        batch_size: int = 100,
        flush_interval: float = 1.0,
        queue_maxsize: int = 1000,
        on_drop: Callable[[], None] | None = None,
        level: int = logging.NOTSET,
    ) -> None:
        super().__init__(level)
        if batch_size <= 0 or flush_interval <= 0 or queue_maxsize <= 0:
            raise ValueError("batch_size, flush_interval and queue_maxsize must be > 0")
        self._url = url
        self._labels = {"job": "scaffold", **(labels or {})}
        self._batch_size = batch_size
        self._flush_interval = flush_interval
        self._queue: asyncio.Queue[logging.LogRecord] = asyncio.Queue(maxsize=queue_maxsize)
        self._send = send or self._http_send
        self._client = client
        self._owns_client = client is None and send is None
        self._task: asyncio.Task[None] | None = None
        self._running = False
        # Set by start(). asyncio.Queue is not thread-safe, so emit() from another thread must hop
        # onto this loop instead of touching the queue directly.
        self._loop: asyncio.AbstractEventLoop | None = None
        self.dropped = 0
        self._on_drop = on_drop

    def _count_drop(self) -> None:
        """Count a dropped record and notify the optional callback (never raises into logging)."""
        self.dropped += 1
        if self._on_drop is not None:
            with contextlib.suppress(Exception):
                self._on_drop()

    def emit(self, record: logging.LogRecord) -> None:
        """Enqueue without blocking; drop-and-count when the queue is full or not running.

        Safe from any thread: on the handler's own loop the record is queued directly; from any
        other thread it is handed to that loop with call_soon_threadsafe.
        """
        loop = self._loop
        if loop is None:
            # Before start(): buffer on the queue; start() drains it on its loop.
            self._enqueue(record)
            return
        if loop.is_closed():
            self._count_drop()
            return
        try:
            running = asyncio.get_running_loop()
        except RuntimeError:
            running = None
        if running is loop:
            self._enqueue(record)
        else:
            try:
                loop.call_soon_threadsafe(self._enqueue, record)
            except RuntimeError:  # loop closed between the check and the call
                self._count_drop()

    def _enqueue(self, record: logging.LogRecord) -> None:
        """Runs on the handler's loop only."""
        try:
            self._queue.put_nowait(record)
        except asyncio.QueueFull:
            self._count_drop()

    def _build_payload(self, records: list[logging.LogRecord]) -> dict[str, Any]:
        values = [
            [str(int(record.created * 1_000_000_000)), self.format(record)] for record in records
        ]
        return {"streams": [{"stream": self._labels, "values": values}]}

    async def _http_send(self, payload: dict[str, Any]) -> None:
        if self._client is None:
            self._client = httpx.AsyncClient(timeout=10.0)
        response = await self._client.post(self._url, json=payload)
        response.raise_for_status()

    async def _run(self) -> None:
        batch: list[logging.LogRecord] = []
        while self._running:
            try:
                record = await asyncio.wait_for(self._queue.get(), timeout=self._flush_interval)
                batch.append(record)
            except TimeoutError:
                pass
            if batch and (len(batch) >= self._batch_size or self._queue.empty()):
                await self._flush(batch)
                batch = []
        # Graceful shutdown: drain whatever is still queued.
        while not self._queue.empty():
            batch.append(self._queue.get_nowait())
        await self._flush(batch)

    async def _flush(self, batch: list[logging.LogRecord]) -> None:
        if not batch:
            return
        try:
            await self._send(self._build_payload(batch))
        except Exception:  # noqa: BLE001  # logging must never crash the app
            # Logging must never crash the app or block: report and move on.
            self.handleError(batch[0])

    def start(self) -> None:
        """Start the background shipping task (requires a running event loop)."""
        if self._task is None or self._task.done():
            self._loop = asyncio.get_running_loop()
            self._running = True
            self._task = asyncio.create_task(self._run())

    async def stop(self) -> None:
        """Stop the background task after draining the queue."""
        self._running = False
        if self._task is not None:
            await self._task
            self._task = None
        if self._owns_client and self._client is not None:
            await self._client.aclose()
            self._client = None
