"""Global concurrency and RPM/TPM limiter for LLM calls (scaffold-ogp.4.1.4).

Three independent budgets, each optional except concurrency:

- ``max_concurrent``: a semaphore bounding in-flight calls (always on).
- ``rpm``: a token bucket of requests per minute; each call costs one request.
- ``tpm``: a token bucket of tokens per minute; each call costs its estimated tokens.

A call reserves capacity up front. If a bucket is short, the call sleeps for exactly
the time until the deficit refills, and ``on_wait`` reports that wait as the metrics
hook. Time and sleep are injectable so the rate behaviour is tested deterministically.

Configured by environment: ``LLM_MAX_CONCURRENCY`` (default 4), ``LLM_RPM``, ``LLM_TPM``.
"""

from __future__ import annotations

import asyncio
import time
from collections.abc import AsyncIterator, Awaitable, Callable, Mapping
from contextlib import asynccontextmanager
from dataclasses import dataclass
from typing import Any

DEFAULT_MAX_CONCURRENT = 4


class LimiterConfigError(ValueError):
    """Raised when a limiter budget is not a positive integer."""


@dataclass
class _Bucket:
    capacity: float
    per_minute: float
    level: float
    updated: float


class Limiter:
    def __init__(
        self,
        *,
        max_concurrent: int = DEFAULT_MAX_CONCURRENT,
        rpm: int | None = None,
        tpm: int | None = None,
        clock: Callable[[], float] = time.monotonic,
        sleep: Callable[[float], Awaitable[object]] = asyncio.sleep,
        on_wait: Callable[[float], None] | None = None,
    ) -> None:
        _require_positive("max_concurrent", max_concurrent)
        if rpm is not None:
            _require_positive("rpm", rpm)
        if tpm is not None:
            _require_positive("tpm", tpm)
        self.max_concurrent = max_concurrent
        self.rpm = rpm
        self.tpm = tpm
        self._semaphore = asyncio.Semaphore(max_concurrent)
        self._clock = clock
        self._sleep = sleep
        self._on_wait = on_wait
        now = clock()
        self._rpm = _Bucket(float(rpm), float(rpm), float(rpm), now) if rpm else None
        self._tpm = _Bucket(float(tpm), float(tpm), float(tpm), now) if tpm else None

    @classmethod
    def from_env(cls, env: Mapping[str, str], **kwargs: Any) -> Limiter:
        return cls(
            max_concurrent=_int_env(env, "LLM_MAX_CONCURRENCY", DEFAULT_MAX_CONCURRENT),
            rpm=_optional_int_env(env, "LLM_RPM"),
            tpm=_optional_int_env(env, "LLM_TPM"),
            **kwargs,
        )

    @asynccontextmanager
    async def acquire(self, tokens: int = 0) -> AsyncIterator[None]:
        """Hold one concurrency slot and reserve RPM/TPM capacity for one call."""
        if self._tpm is not None and tokens > self._tpm.capacity:
            raise ValueError(
                f"request of {tokens} tokens exceeds the TPM bucket of {int(self._tpm.capacity)}"
            )
        async with self._semaphore:
            wait = self._reserve_all(tokens)
            if wait > 0:
                if self._on_wait is not None:
                    self._on_wait(wait)
                await self._sleep(wait)
            yield

    def _reserve_all(self, tokens: int) -> float:
        now = self._clock()
        waits: list[float] = []
        if self._rpm is not None:
            waits.append(_reserve(self._rpm, 1.0, now))
        if self._tpm is not None:
            waits.append(_reserve(self._tpm, float(tokens), now))
        return max(waits, default=0.0)


def _reserve(bucket: _Bucket, cost: float, now: float) -> float:
    """Refill, deduct ``cost`` (may go negative), and return the seconds until it is repaid."""
    elapsed = max(0.0, now - bucket.updated)
    bucket.level = min(bucket.capacity, bucket.level + elapsed * bucket.per_minute / 60.0)
    bucket.updated = now
    bucket.level -= cost
    if bucket.level >= 0:
        return 0.0
    return -bucket.level * 60.0 / bucket.per_minute


def _require_positive(name: str, value: int) -> None:
    if value < 1:
        raise LimiterConfigError(f"{name} must be >= 1, got {value}")


def _int_env(env: Mapping[str, str], name: str, default: int) -> int:
    raw = env.get(name)
    if raw is None or not raw.strip():
        return default
    return _parse_int(name, raw)


def _optional_int_env(env: Mapping[str, str], name: str) -> int | None:
    raw = env.get(name)
    if raw is None or not raw.strip():
        return None
    return _parse_int(name, raw)


def _parse_int(name: str, raw: str) -> int:
    try:
        value = int(raw)
    except ValueError as exc:
        raise LimiterConfigError(f"{name} must be an integer, got {raw!r}") from exc
    _require_positive(name, value)
    return value
