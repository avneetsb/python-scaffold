"""set_json_if_absent stores only when the key is absent, with a TTL (scaffold-7xi.2.6)."""

from __future__ import annotations

from typing import Any, cast

import pytest
from scaffold_cache.cache import RedisCache
from scaffold_core.pooling import PoolConfig


class _NxRedis:
    """Fake client that honours SET NX and records the expiry arguments it was given."""

    def __init__(self) -> None:
        self.data: dict[str, str] = {}
        self.calls: list[dict[str, Any]] = []

    async def set(
        self,
        key: str,
        value: str,
        nx: bool = False,
        ex: int | None = None,
        px: int | None = None,
    ) -> bool | None:
        self.calls.append({"key": key, "nx": nx, "ex": ex, "px": px})
        if nx and key in self.data:
            return None
        self.data[key] = value
        return True


@pytest.fixture()
def fake() -> _NxRedis:
    return _NxRedis()


@pytest.fixture()
def cache(fake: _NxRedis) -> RedisCache:
    return RedisCache(cast(Any, fake), PoolConfig(name="cache", max_size=20))


async def test_set_if_absent_stores_when_key_is_missing(cache: RedisCache, fake: _NxRedis) -> None:
    assert await cache.set_json_if_absent("k", {"v": 1}, ttl=30) is True
    assert fake.data["k"] == '{"v": 1}'
    assert fake.calls[-1] == {"key": "k", "nx": True, "ex": 30, "px": None}


async def test_set_if_absent_does_not_overwrite_existing_key(
    cache: RedisCache, fake: _NxRedis
) -> None:
    await cache.set_json_if_absent("k", "first", ttl=30)
    assert await cache.set_json_if_absent("k", "second", ttl=30) is False
    assert fake.data["k"] == '"first"'


async def test_set_if_absent_sub_second_ttl_uses_milliseconds(
    cache: RedisCache, fake: _NxRedis
) -> None:
    assert await cache.set_json_if_absent("k", 1, ttl=0.5) is True
    assert fake.calls[-1] == {"key": "k", "nx": True, "ex": None, "px": 500}
