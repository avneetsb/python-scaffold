"""Unit tests for scaffold-cache (fake redis client; no live Redis)."""

from typing import Any

import pytest
from scaffold_cache import RedisCache
from scaffold_core import PoolConfig


class FakeRedis:
    """Duck-typed stand-in for redis.asyncio.Redis."""

    def __init__(self) -> None:
        self.store: dict[str, str] = {}
        self.ttls: dict[str, float] = {}

    async def get(self, key: str) -> str | None:
        return self.store.get(key)

    async def set(self, key: str, value: str, ex: float | None = None) -> None:
        self.store[key] = value
        if ex is not None:
            self.ttls[key] = ex

    async def delete(self, *keys: str) -> int:
        return sum(1 for k in keys if self.store.pop(k, None) is not None)

    async def ping(self) -> bool:
        return True

    async def aclose(self) -> None:
        self.store.clear()


@pytest.fixture()
def cache() -> RedisCache:
    return RedisCache(FakeRedis(), PoolConfig(name="cache", max_size=20))


async def test_set_and_get_json(cache: RedisCache) -> None:
    await cache.set_json("k", {"a": 1})
    assert await cache.get_json("k") == {"a": 1}


async def test_get_missing_returns_none(cache: RedisCache) -> None:
    assert await cache.get_json("nope") is None


async def test_set_json_with_ttl(cache: RedisCache) -> None:
    await cache.set_json("k", "v", ttl=30)
    fake: Any = cache._client
    assert fake.ttls["k"] == 30


async def test_delete(cache: RedisCache) -> None:
    await cache.set_json("k", 1)
    assert await cache.delete("k", "ghost") == 1


async def test_from_url_builds_pool_with_enforced_limit() -> None:
    cache = RedisCache.from_url("redis://localhost:6379/0", PoolConfig(name="cache", max_size=11))
    try:
        pool = cache._client.connection_pool
        assert pool.max_connections == 11
    finally:
        await cache.aclose()
