"""Pooled Redis client with explicit TTLs (architecture rules 4 and 6)."""

from __future__ import annotations

import json
from typing import Any

from redis.asyncio import ConnectionPool, Redis
from scaffold_core.pooling import PoolConfig


class RedisCache:
    """Thin pooled Redis wrapper: JSON values, explicit TTLs, pooled connections."""

    def __init__(self, client: Redis, config: PoolConfig) -> None:
        self._client = client
        self.config = config

    @classmethod
    def from_url(cls, url: str, config: PoolConfig, **pool_kwargs: Any) -> RedisCache:
        """Build a cache backed by a pooled Redis client with enforced limits."""
        pool = ConnectionPool.from_url(url, max_connections=config.max_size, **pool_kwargs)
        return cls(Redis(connection_pool=pool), config)

    async def get_json(self, key: str) -> Any:
        """Return the decoded JSON value, or None when the key is absent."""
        raw = await self._client.get(key)
        return None if raw is None else json.loads(raw)

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        """Store ``value`` as JSON; ``ttl`` seconds when given, else no expiry."""
        payload = json.dumps(value)
        if ttl is None:
            await self._client.set(key, payload)
        elif ttl >= 1:
            await self._client.set(key, payload, ex=int(ttl))
        else:
            await self._client.set(key, payload, px=max(1, int(ttl * 1000)))

    async def delete(self, *keys: str) -> int:
        return await self._client.delete(*keys)

    async def ping(self) -> bool:
        return bool(await self._client.ping())

    async def aclose(self) -> None:
        await self._client.aclose()
