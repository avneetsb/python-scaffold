"""Consumer worker process: connect, consume until told to stop, then drain and close (2.17).

A generated worker is one handler function plus one call to :func:`run_worker`. The runner owns
the connection, the bounded consumer, signal handling and the graceful stop. The JetStream
defaults the samples used are parameters with those values as defaults.
"""

from __future__ import annotations

import asyncio
import logging
import signal
from collections.abc import Awaitable, Callable
from typing import Any

import nats

from scaffold_queue.consumer import EventConsumer, EventHandler
from scaffold_queue.producer import EventProducer

logger = logging.getLogger("scaffold_queue.worker")

Connect = Callable[[str], Awaitable[Any]]
ConsumerFactory = Callable[..., Any]


async def run_worker(
    handler: EventHandler,
    *,
    nats_url: str,
    stream: str = "events",
    max_workers: int = 4,
    install_signal_handlers: bool = True,
    stop: asyncio.Event | None = None,
    connect: Connect = nats.connect,
    consumer_factory: ConsumerFactory = EventConsumer,
) -> None:
    """Consume ``stream`` with ``handler`` until ``stop`` is set or SIGINT/SIGTERM arrives.

    A connection failure is logged and returns without consuming, so the process exits cleanly
    rather than spinning. On stop the consumer drains in-flight messages before the connection
    closes.
    """
    if not nats_url:
        raise RuntimeError("run_worker requires a NATS URL: there is nothing to consume")
    try:
        conn = await connect(nats_url)
    except Exception:
        logger.exception("worker: NATS unavailable; consumption disabled")
        return

    stop_event = stop or asyncio.Event()
    if install_signal_handlers:
        loop = asyncio.get_running_loop()
        for sig in (signal.SIGINT, signal.SIGTERM):
            loop.add_signal_handler(sig, stop_event.set)

    # Provision the stream before consuming: a cold-started stack has no
    # pre-created JetStream stream and the consumer would crash-loop (scaffold-5sl).
    await EventProducer(conn.jetstream(), stream=stream).ensure_stream()
    consumer = consumer_factory(conn.jetstream(), handler, stream=stream, max_workers=max_workers)
    await consumer.start()
    logger.info("worker started (stream=%s, workers=%d)", stream, max_workers)
    try:
        await stop_event.wait()
    finally:
        await consumer.stop()
        await conn.close()
        logger.info("worker stopped")
