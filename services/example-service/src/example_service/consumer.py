"""Background JetStream consumer: logs ingested events with at-least-once delivery."""

from __future__ import annotations

import asyncio
import logging
from typing import TYPE_CHECKING

import nats
from scaffold_queue import EventConsumer

if TYPE_CHECKING:
    from example_service.deps import AppState

logger = logging.getLogger("example_service.consumer")


async def run_consumer(state: AppState, stop: asyncio.Event) -> None:
    """Consume the events stream until ``stop`` is set.

    A connection failure disables consumption for this process (logged, not
    fatal): the producer path degrades the same way, keeping the API up.
    """
    try:
        conn = await nats.connect(state.settings.nats_url)
    except Exception:
        logger.exception("consumer: NATS unavailable; consumption disabled")
        return
    js = conn.jetstream()

    async def handle(data: bytes) -> None:
        logger.info("event received: %s", data.decode(errors="replace")[:500])
        state.events_consumed += 1

    consumer = EventConsumer(
        js,
        handle,
        stream=state.settings.nats_stream,
        max_workers=state.settings.consumer_workers,
    )
    await consumer.start()
    logger.info(
        "consumer started (stream=%s, workers=%d)",
        state.settings.nats_stream,
        consumer.max_workers,
    )
    try:
        await stop.wait()
    finally:
        await consumer.stop()
        await conn.close()
        logger.info("consumer stopped after %d events", state.events_consumed)
