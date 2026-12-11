"""Application state: pooled resources with an explicit lifecycle.

The app factory builds real pooled resources at startup (never at import);
tests inject fakes through the same interface.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import AsyncIterator

import nats
from fastapi import Request
from scaffold_cache import RedisCache
from scaffold_core import resolve_pool_config
from scaffold_db import create_pooled_engine
from scaffold_queue import EventProducer
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from example_service.config import Settings

logger = logging.getLogger("example_service.state")


class AppState:
    """Owns the pooled resources; ``startup``/``shutdown`` bracket their lifecycle."""

    def __init__(
        self,
        *,
        settings: Settings,
        engine: AsyncEngine | None = None,
        sessions: async_sessionmaker[AsyncSession] | None = None,
        cache: RedisCache | None = None,
        producer: EventProducer | None = None,
    ) -> None:
        self.settings = settings
        self.engine = engine
        self.sessions = sessions
        self.cache = cache
        self.producer = producer
        self.events_consumed = 0
        self._consumer_stop: asyncio.Event | None = None
        self._consumer_task: asyncio.Task[None] | None = None

    async def startup(self) -> None:
        """Ensure the JetStream stream and start the background consumer."""
        if self.producer is None and self.settings.nats_url:
            self.producer = await _connect_producer(self.settings)
        if self.producer is not None:
            try:
                await self.producer.ensure_stream()
            except Exception:
                logger.exception("could not ensure JetStream stream")
        if self.settings.run_consumer_in_api:
            await self.start_consumer()

    async def start_consumer(self) -> None:
        """Start the consumer loop once per process; no-op when NATS is not configured."""
        if not self.settings.nats_url or self._consumer_task is not None:
            return
        from example_service.consumer import run_consumer

        self._consumer_stop = asyncio.Event()
        self._consumer_task = asyncio.create_task(run_consumer(self, self._consumer_stop))

    async def shutdown(self) -> None:
        """Stop the consumer, then close cache and engine."""
        if self._consumer_stop is not None:
            self._consumer_stop.set()
        if self._consumer_task is not None:
            await self._consumer_task
            self._consumer_task = None
        if self.cache is not None:
            await self.cache.aclose()
        if self.engine is not None:
            await self.engine.dispose()


async def _connect_producer(settings: Settings) -> EventProducer | None:
    """Connect to NATS; degrade gracefully (event ingestion disabled) on failure."""
    try:
        conn = await nats.connect(settings.nats_url)
        return EventProducer(conn.jetstream(), stream=settings.nats_stream)
    except Exception:
        logger.exception("NATS unavailable; event ingestion disabled")
        return None


def build_state(settings: Settings) -> AppState:
    """Build real pooled resources from settings (startup path, not import)."""
    engine = create_pooled_engine(
        settings.postgres_dsn,
        resolve_pool_config("db", default_size=settings.db_pool_size),
        search_path=f"{settings.db_schema}, public",
    )
    sessions = async_sessionmaker(engine, expire_on_commit=False)
    cache = RedisCache.from_url(
        settings.redis_url,
        resolve_pool_config("cache", default_size=settings.cache_pool_size),
    )
    return AppState(settings=settings, engine=engine, sessions=sessions, cache=cache)


async def get_db(request: Request) -> AsyncIterator[AsyncSession]:
    """FastAPI dependency: one pooled session per request."""
    state: AppState = request.app.state.app_state
    if state.sessions is None:
        raise RuntimeError("database not configured for this app state")
    async with state.sessions() as session:
        yield session


def get_state(request: Request) -> AppState:
    """FastAPI dependency: the application state."""
    state: AppState = request.app.state.app_state
    return state
