"""Service resource container: pooled database, cache and event producer.

A service builds its resources once from settings and hands them to the app. The container owns
their startup and shutdown and exposes readiness checks, so a generated service never hand-wires
the pools. Resources that a service does not use are ``None`` and are skipped everywhere.
"""

from __future__ import annotations

from collections.abc import AsyncIterator, Awaitable, Callable
from dataclasses import dataclass
from typing import Any, Protocol

from fastapi import Request
from scaffold_cache import RedisCache
from scaffold_core import resolve_pool_config
from scaffold_db import create_pooled_engine, register_pool_metrics
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker


class EventPublisher(Protocol):
    """The producer surface the container needs (EventProducer satisfies it)."""

    async def ensure_stream(self, subjects: list[str] | None = None) -> None: ...

    async def stream_ready(self) -> bool: ...


ReadinessCheck = Callable[[], Awaitable[bool]]


@dataclass
class ServiceResources:
    """Pooled resources for one service. Any member may be None when the service does not use it."""

    engine: AsyncEngine | None = None
    sessions: async_sessionmaker[AsyncSession] | None = None
    cache: RedisCache | None = None
    producer: Any = None

    async def startup(self) -> None:
        """Ensure the event stream exists when a producer is configured."""
        if self.producer is not None:
            await self.producer.ensure_stream()

    async def shutdown(self) -> None:
        """Close the cache and dispose the engine. Safe to call more than once."""
        if self.cache is not None:
            await self.cache.aclose()
            self.cache = None
        if self.engine is not None:
            await self.engine.dispose()
            self.engine = None
            self.sessions = None

    def readiness_checks(self) -> dict[str, ReadinessCheck]:
        """Readiness probes for the resources this container holds."""
        checks: dict[str, ReadinessCheck] = {}
        if self.engine is not None:
            engine = self.engine

            async def database_ready() -> bool:
                async with engine.connect() as conn:
                    await conn.scalar(select(1))
                return True

            checks["database"] = database_ready
        if self.cache is not None:
            cache = self.cache

            async def cache_ready() -> bool:
                return await cache.ping()

            checks["cache"] = cache_ready
        if self.producer is not None:
            producer = self.producer

            async def queue_ready() -> bool:
                result: object = await producer.stream_ready()
                return bool(result)

            checks["queue"] = queue_ready
        return checks


def build_resources(
    *,
    postgres_dsn: str | None = None,
    db_schema: str = "public",
    db_pool_size: int = 10,
    redis_url: str | None = None,
    cache_pool_size: int = 10,
) -> ServiceResources:
    """Build real pooled resources from explicit settings. Only what is configured is created."""
    engine: AsyncEngine | None = None
    sessions: async_sessionmaker[AsyncSession] | None = None
    cache: RedisCache | None = None
    if postgres_dsn:
        engine = create_pooled_engine(
            postgres_dsn,
            resolve_pool_config("db", default_size=db_pool_size),
            search_path=f"{db_schema}, public",
        )
        register_pool_metrics(engine)
        sessions = async_sessionmaker(engine, expire_on_commit=False)
    if redis_url:
        cache = RedisCache.from_url(
            redis_url,
            resolve_pool_config("cache", default_size=cache_pool_size),
        )
    return ServiceResources(engine=engine, sessions=sessions, cache=cache)


async def get_db(request: Request) -> AsyncIterator[AsyncSession]:
    """FastAPI dependency: one pooled session per request, from the app's resource container."""
    resources: ServiceResources = request.app.state.resources
    if resources.sessions is None:
        raise RuntimeError("database not configured for this app")
    async with resources.sessions() as session:
        yield session


def get_resources(request: Request) -> ServiceResources:
    """FastAPI dependency: the app's resource container."""
    resources: ServiceResources = request.app.state.resources
    return resources


def get_cache(request: Request) -> RedisCache:
    """FastAPI dependency: the pooled cache. Raises when the service did not configure one."""
    resources: ServiceResources = request.app.state.resources
    if resources.cache is None:
        raise RuntimeError("cache not configured for this app")
    return resources.cache


def get_producer(request: Request) -> Any:
    """FastAPI dependency: the event producer. Raises when the service did not configure one."""
    resources: ServiceResources = request.app.state.resources
    if resources.producer is None:
        raise RuntimeError("event producer not configured for this app")
    return resources.producer
