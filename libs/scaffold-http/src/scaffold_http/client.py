"""Pooled httpx async client factory (architecture rule 4: configured pools)."""

from __future__ import annotations

from typing import Any

import httpx
from scaffold_core.pooling import PoolConfig


def create_pooled_client(
    config: PoolConfig, *, timeout: float = 30.0, **kwargs: Any
) -> httpx.AsyncClient:
    """Build an AsyncClient with enforced connection-pool limits."""
    return httpx.AsyncClient(
        limits=httpx.Limits(
            max_connections=config.max_size,
            max_keepalive_connections=min(config.max_size, 20),
        ),
        timeout=timeout,
        **kwargs,
    )


class HttpClient:
    """Thin pooled wrapper with JSON helpers over an httpx AsyncClient."""

    def __init__(self, client: httpx.AsyncClient) -> None:
        self._client = client

    @classmethod
    def from_config(cls, config: PoolConfig, **kwargs: Any) -> HttpClient:
        return cls(create_pooled_client(config, **kwargs))

    async def get(self, url: str, **kwargs: Any) -> httpx.Response:
        return await self._client.get(url, **kwargs)

    async def post_json(self, url: str, payload: Any, **kwargs: Any) -> httpx.Response:
        return await self._client.post(url, json=payload, **kwargs)

    async def aclose(self) -> None:
        await self._client.aclose()
