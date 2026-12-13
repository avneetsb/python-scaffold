"""Pooled Redis client with explicit TTLs (architecture rules 4 and 6)."""

from __future__ import annotations

import asyncio
import json
import random
import weakref
from collections.abc import Awaitable, Callable
from typing import Any

from redis.asyncio import ConnectionPool, Redis
from scaffold_core.pooling import PoolConfig


class RedisCache:
    """Thin pooled Redis wrapper: JSON values, explicit TTLs, pooled connections."""

    def __init__(self, client: Redis, config: PoolConfig) -> None:
        self._client = client
        self.config = config
        # One lock per key while a load is in flight; weak values keep the map bounded.
        self._locks: weakref.WeakValueDictionary[str, asyncio.Lock] = weakref.WeakValueDictionary()

    @classmethod
    def from_url(cls, url: str, config: PoolConfig, **pool_kwargs: Any) -> RedisCache:
        """Build a cache backed by a pooled Redis client with enforced limits."""
        pool = ConnectionPool.from_url(url, max_connections=config.max_size, **pool_kwargs)
        return cls(Redis(connection_pool=pool), config)

    async def get_json(self, key: str) -> Any:
        """Return the decoded JSON value, or None when absent or corrupt."""
        raw = await self._client.get(key)
        if raw is None:
            return None
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            # Corrupt cache entry: treat as a miss and evict it.
            await self._client.delete(key)
            return None

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        """Store ``value`` as JSON; ``ttl`` seconds when given, else no expiry."""
        payload = json.dumps(value)
        if ttl is None:
            await self._client.set(key, payload)
        elif ttl >= 1:
            await self._client.set(key, payload, ex=int(ttl))
        else:
            await self._client.set(key, payload, px=max(1, int(ttl * 1000)))

    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool:
        """Store ``value`` as JSON with a TTL only when ``key`` is absent (Redis SET NX).

        Returns True when the value was stored, False when the key already existed.
        """
        payload = json.dumps(value)
        if ttl >= 1:
            stored = await self._client.set(key, payload, nx=True, ex=int(ttl))
        else:
            stored = await self._client.set(key, payload, nx=True, px=max(1, int(ttl * 1000)))
        return bool(stored)

    async def get_or_load_json(
        self,
        key: str,
        loader: Callable[[], Awaitable[Any]],
        *,
        ttl: float,
        jitter: float = 0.0,
    ) -> Any:
        """Return the cached value, loading it once per key under concurrent misses.

        ``jitter`` (seconds) adds a random extra expiry in ``[0, jitter)`` so entries written
        together do not all expire together.
        """
        cached = await self.get_json(key)
        if cached is not None:
            return cached
        lock = self._locks.get(key)
        if lock is None:
            lock = asyncio.Lock()
            self._locks[key] = lock
        async with lock:
            # Double-check: another waiter may have loaded the value while this one waited.
            cached = await self.get_json(key)
            if cached is not None:
                return cached
            value = await loader()
            effective_ttl = ttl + (random.SystemRandom().uniform(0, jitter) if jitter > 0 else 0.0)
            await self.set_json(key, value, ttl=effective_ttl)
            return value

    async def delete(self, *keys: str) -> int:
        return await self._client.delete(*keys)

    async def ping(self) -> bool:
        return bool(await self._client.ping())

    async def aclose(self) -> None:
        await self._client.aclose()
