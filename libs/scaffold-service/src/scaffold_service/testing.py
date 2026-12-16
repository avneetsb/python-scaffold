"""Test helpers for service code (scaffold-ogp.7.1.4).

``assert_loop_not_blocked`` runs an async handler while a sampler task measures how late it wakes
on a fixed interval. A blocking call (``time.sleep``, a CPU-bound loop, a synchronous client) holds
the event loop, so the sampler wakes late and the gap is reported as event loop lag. The handler's
result is returned unchanged when the lag stays within the limit.
"""

from __future__ import annotations

import asyncio
import time
from collections.abc import Awaitable, Callable
from typing import Any

__all__ = ["FakeCache", "FakeProducer", "assert_loop_not_blocked"]


class FakeProducer:
    """Duck-typed event producer: records each publish and returns an increasing sequence."""

    def __init__(self) -> None:
        self.published: list[tuple[str, dict[str, Any]]] = []
        self.streams_ensured = 0

    async def ensure_stream(self, subjects: list[str] | None = None) -> None:
        self.streams_ensured += 1

    async def publish(self, subject: str, payload: dict[str, Any]) -> int:
        self.published.append((subject, payload))
        return len(self.published)


class FakeCache:
    """Duck-typed in-memory stand-in for the platform cache (same async surface as RedisCache)."""

    def __init__(self) -> None:
        self.store: dict[str, Any] = {}

    async def get_json(self, key: str) -> Any:
        return self.store.get(key)

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        self.store[key] = value

    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool:
        """Reserve ``key`` once; False when a record already exists (idempotency protocol)."""
        if key in self.store:
            return False
        self.store[key] = value
        return True

    async def delete(self, *keys: str) -> int:
        return sum(1 for k in keys if self.store.pop(k, None) is not None)

    async def ping(self) -> bool:
        return True

    async def aclose(self) -> None:
        self.store.clear()


async def assert_loop_not_blocked[T](
    handler: Callable[[], Awaitable[T]],
    *,
    max_lag_s: float = 0.05,
    interval_s: float = 0.01,
) -> T:
    """Await ``handler()`` and fail if the event loop was blocked for longer than ``max_lag_s``."""
    lags: list[float] = []
    last = [time.perf_counter()]

    async def sampler() -> None:
        while True:
            await asyncio.sleep(interval_s)
            now = time.perf_counter()
            lags.append(now - last[0] - interval_s)
            last[0] = now

    task = asyncio.create_task(sampler())
    await asyncio.sleep(0)  # let the sampler start sleeping before the handler runs
    try:
        result = await handler()
    finally:
        # A handler that never yields leaves the sampler asleep; the gap since its last wake is
        # the blocking time.
        lags.append(time.perf_counter() - last[0] - interval_s)
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)

    worst = max(lags)
    if worst > max_lag_s:
        raise AssertionError(
            f"event loop blocked for {worst * 1000:.0f} ms (limit {max_lag_s * 1000:.0f} ms)"
        )
    return result
