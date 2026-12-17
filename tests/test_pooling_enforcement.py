"""Repo-level pooling enforcement gate (bead scaffold-xjx.2.22).

Every pooled factory in the scaffold must carry explicit, positive limits —
architecture rule 4. This test fails loudly if a factory regresses to
implicit or driver-default pooling.
"""

from typing import Any

import pytest
from scaffold_cache import RedisCache
from scaffold_core import PoolConfig, PoolConfigError, resolve_pool_config
from scaffold_db import create_pooled_engine
from scaffold_http import create_pooled_client
from scaffold_logging import LokiHandler
from scaffold_queue import EventConsumer

DB_URL = "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"


def test_pool_config_rejects_zero_and_negative() -> None:
    with pytest.raises(PoolConfigError):
        PoolConfig(name="x", max_size=0)
    with pytest.raises(PoolConfigError):
        PoolConfig(name="x", max_size=5, max_overflow=-1)


def test_env_override_wins_over_default(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("SCAFFOLD_CACHE_POOL_SIZE", "33")
    assert resolve_pool_config("cache", default_size=20).max_size == 33


async def test_db_engine_pool_limits() -> None:
    engine = create_pooled_engine(DB_URL, PoolConfig(name="db", max_size=6, max_overflow=2))
    try:
        pool: Any = engine.pool
        assert pool.size() == 6
    finally:
        await engine.dispose()


async def test_cache_pool_limits() -> None:
    cache = RedisCache.from_url("redis://localhost:6379/0", PoolConfig(name="cache", max_size=8))
    try:
        assert cache._client.connection_pool.max_connections == 8
    finally:
        await cache.aclose()


async def test_http_pool_limits() -> None:
    client = create_pooled_client(PoolConfig(name="http", max_size=12))
    try:
        transport: Any = client._transport
        pool: Any = transport._pool
        assert pool._max_connections == 12
    finally:
        await client.aclose()


def test_consumer_worker_bound() -> None:
    async def handler(data: bytes) -> None:
        return None

    with pytest.raises(ValueError, match="max_workers must be > 0"):
        EventConsumer(None, handler, max_workers=0)  # type: ignore[arg-type]


def test_logging_queue_bounds() -> None:
    with pytest.raises(ValueError, match="must be > 0"):
        LokiHandler(queue_maxsize=0)
