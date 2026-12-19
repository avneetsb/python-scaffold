"""Pooled httpx async client factory (architecture rule 4: configured pools).

Every call has a bounded lifetime: connect, read, write and pool waits each have
their own timeout. Retries are bounded and jittered, and only apply to idempotent
methods, so a retry can never repeat a side effect the server already performed.
"""

from __future__ import annotations

import asyncio
import random
from collections.abc import Awaitable, Callable
from typing import Any

import httpx
from scaffold_core.correlation import CORRELATION_HEADER, current_correlation_id
from scaffold_core.pooling import PoolConfig

# Methods safe to repeat without changing the outcome (RFC 9110 section 9.2.2).
IDEMPOTENT_METHODS: frozenset[str] = frozenset({"GET", "HEAD", "PUT", "DELETE"})
# Responses that indicate a transient server or gateway condition.
RETRYABLE_STATUS: frozenset[int] = frozenset({502, 503, 504})


def create_pooled_client(
    config: PoolConfig,
    *,
    timeout: float = 30.0,
    connect_timeout: float = 5.0,
    **kwargs: Any,
) -> httpx.AsyncClient:
    """Build an AsyncClient with enforced pool limits and per-phase timeouts."""
    return httpx.AsyncClient(
        limits=httpx.Limits(
            max_connections=config.max_size,
            max_keepalive_connections=min(config.max_size, 20),
        ),
        timeout=httpx.Timeout(timeout, connect=connect_timeout),
        **kwargs,
    )


class HttpClient:
    """Pooled wrapper with JSON helpers and bounded, jittered retries.

    Retries apply to idempotent methods only, on transport errors and on
    ``RETRYABLE_STATUS`` responses. The delay before retry ``n`` (1-based) is a
    full-jitter draw in ``[0, min(backoff_cap, backoff_base * 2**(n-1))]``.
    """

    def __init__(
        self,
        client: httpx.AsyncClient,
        *,
        max_retries: int = 2,
        backoff_base: float = 0.1,
        backoff_cap: float = 2.0,
        sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
        rng: Callable[[], float] = random.random,
    ) -> None:
        if max_retries < 0:
            raise ValueError(f"max_retries must be >= 0, got {max_retries}")
        if backoff_base < 0 or backoff_cap < 0:
            raise ValueError("backoff_base and backoff_cap must be non-negative")
        self._client = client
        self._max_retries = max_retries
        self._backoff_base = backoff_base
        self._backoff_cap = backoff_cap
        self._sleep = sleep
        self._rng: Callable[[], float] = rng

    @classmethod
    def from_config(cls, config: PoolConfig, **kwargs: Any) -> HttpClient:
        return cls(create_pooled_client(config), **kwargs)

    def _delay(self, retry_number: int) -> float:
        # Annotated: mypy 2.4 infers the integer exponent expression as Any,
        # which would otherwise leak through no-any-return (probed 2026-12-15).
        ceiling: float = min(self._backoff_cap, self._backoff_base * (2 ** (retry_number - 1)))
        return self._rng() * ceiling

    async def _request(self, method: str, url: str, **kwargs: Any) -> httpx.Response:
        cid = current_correlation_id()
        if cid is not None:
            headers = httpx.Headers(kwargs.get("headers") or {})
            if CORRELATION_HEADER not in headers:
                headers[CORRELATION_HEADER] = cid
            kwargs["headers"] = headers
        retryable = method.upper() in IDEMPOTENT_METHODS
        attempt = 0
        while True:
            try:
                response = await self._client.request(method, url, **kwargs)
            except httpx.TransportError:
                if not retryable or attempt >= self._max_retries:
                    raise
            else:
                if (
                    not retryable
                    or response.status_code not in RETRYABLE_STATUS
                    or attempt >= self._max_retries
                ):
                    return response
            attempt += 1
            await self._sleep(self._delay(attempt))

    async def get(self, url: str, **kwargs: Any) -> httpx.Response:
        return await self._request("GET", url, **kwargs)

    async def head(self, url: str, **kwargs: Any) -> httpx.Response:
        return await self._request("HEAD", url, **kwargs)

    async def put_json(self, url: str, payload: Any, **kwargs: Any) -> httpx.Response:
        return await self._request("PUT", url, json=payload, **kwargs)

    async def delete(self, url: str, **kwargs: Any) -> httpx.Response:
        return await self._request("DELETE", url, **kwargs)

    async def post_json(self, url: str, payload: Any, **kwargs: Any) -> httpx.Response:
        """POST is never retried: it is not idempotent."""
        return await self._request("POST", url, json=payload, **kwargs)

    async def aclose(self) -> None:
        await self._client.aclose()
