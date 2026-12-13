"""get_or_load_json runs the loader once per key under concurrent misses (scaffold-7xi.3.7)."""

from __future__ import annotations

import asyncio
from typing import Any, cast

import pytest
from scaffold_cache.cache import RedisCache
from scaffold_core.pooling import PoolConfig


class _Redis:
    """Minimal async client: the get/set surface RedisCache uses."""

    def __init__(self) -> None:
        self.data: dict[str, str] = {}
        self.expiries: list[float | int | None] = []

    async def get(self, key: str) -> str | None:
        return self.data.get(key)

    async def set(
        self,
        key: str,
        value: str,
        ex: float | None = None,
        px: float | None = None,
        nx: bool = False,
    ) -> bool | None:
        self.expiries.append(ex if ex is not None else px)
        self.data[key] = value
        return True


@pytest.fixture()
def cache() -> RedisCache:
    return RedisCache(cast(Any, _Redis()), PoolConfig(name="cache", max_size=20))


async def test_single_flight_loader_runs_once_under_concurrent_misses(cache: RedisCache) -> None:
    calls = 0

    async def loader() -> dict[str, int]:
        nonlocal calls
        calls += 1
        await asyncio.sleep(0.01)
        return {"v": 42}

    results = await asyncio.gather(
        *(cache.get_or_load_json("hot", loader, ttl=60) for _ in range(25))
    )
    assert calls == 1
    assert all(result == {"v": 42} for result in results)


async def test_single_flight_returns_cached_value_without_loading(cache: RedisCache) -> None:
    await cache.set_json("k", "stored", ttl=60)

    async def loader() -> str:
        raise AssertionError("loader must not run on a hit")

    assert await cache.get_or_load_json("k", loader, ttl=60) == "stored"


async def test_single_flight_ttl_jitter_stays_within_bounds() -> None:
    fake = _Redis()
    cache = RedisCache(cast(Any, fake), PoolConfig(name="cache", max_size=20))

    async def loader() -> int:
        return 1

    for index in range(20):
        await cache.get_or_load_json(f"j{index}", loader, ttl=100, jitter=10)
    expiries = [float(value) for value in fake.expiries if value is not None]
    assert len(expiries) == 20
    assert all(100 <= expiry < 110 for expiry in expiries)
    assert len(set(expiries)) > 1  # jitter actually spreads expiry
