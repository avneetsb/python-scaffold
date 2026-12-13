"""Idempotency-Key: replay, reject a reused key, release on failure (scaffold-7xi.2.7)."""

from __future__ import annotations

import asyncio
from typing import Any, cast

import pytest
from scaffold_cache.cache import RedisCache
from scaffold_core.pooling import PoolConfig
from scaffold_service.idempotency import (
    IdempotencyConflictError,
    IdempotencyInProgressError,
    body_fingerprint,
    run_idempotent,
)


class _Redis:
    """Minimal async client: the get/set/delete surface RedisCache uses."""

    def __init__(self) -> None:
        self.data: dict[str, str] = {}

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
        if nx and key in self.data:
            return None
        self.data[key] = value
        return True

    async def delete(self, *keys: str) -> int:
        return sum(1 for k in keys if self.data.pop(k, None) is not None)


@pytest.fixture()
def cache() -> RedisCache:
    return RedisCache(cast(Any, _Redis()), PoolConfig(name="cache", max_size=20))


async def test_idempotency_replays_the_same_key_and_body(cache: RedisCache) -> None:
    calls = 0

    async def produce() -> dict[str, int]:
        nonlocal calls
        calls += 1
        return {"id": 7}

    fp = body_fingerprint(b'{"a": 1}')
    first = await run_idempotent(cache, "k1", fp, produce, ttl=60)
    second = await run_idempotent(cache, "k1", fp, produce, ttl=60)
    assert first == ({"id": 7}, False)
    assert second == ({"id": 7}, True)
    assert calls == 1


async def test_idempotency_reused_key_with_different_body_is_a_conflict(cache: RedisCache) -> None:
    async def produce() -> dict[str, int]:
        return {"id": 1}

    await run_idempotent(cache, "k2", body_fingerprint(b"one"), produce, ttl=60)
    with pytest.raises(IdempotencyConflictError):
        await run_idempotent(cache, "k2", body_fingerprint(b"two"), produce, ttl=60)


async def test_idempotency_retry_during_first_request_is_in_progress(cache: RedisCache) -> None:
    gate = asyncio.Event()

    async def slow() -> dict[str, int]:
        await gate.wait()
        return {"id": 3}

    fp = body_fingerprint(b"x")
    first = asyncio.create_task(run_idempotent(cache, "k3", fp, slow, ttl=60))
    await asyncio.sleep(0)  # let the first request reserve the key
    with pytest.raises(IdempotencyInProgressError):
        await run_idempotent(cache, "k3", fp, slow, ttl=60)
    gate.set()
    assert await first == ({"id": 3}, False)


async def test_idempotency_failed_request_releases_the_key(cache: RedisCache) -> None:
    async def boom() -> dict[str, int]:
        raise RuntimeError("downstream failed")

    async def ok() -> dict[str, int]:
        return {"id": 9}

    fp = body_fingerprint(b"y")
    with pytest.raises(RuntimeError):
        await run_idempotent(cache, "k4", fp, boom, ttl=60)
    # The failed attempt did not record a response, so a retry runs the request again.
    assert await run_idempotent(cache, "k4", fp, ok, ttl=60) == ({"id": 9}, False)
