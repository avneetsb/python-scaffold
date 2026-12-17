"""The duck-typed doubles and the event-loop guard are pinned here (scaffold-7xi.7.13)."""

from __future__ import annotations

import time

import pytest
from scaffold_service.testing import FakeCache, FakeProducer, assert_loop_not_blocked


async def _fast() -> str:
    return "ok"


async def _blocking() -> str:
    deadline = time.perf_counter() + 0.2
    while time.perf_counter() < deadline:
        pass
    return "late"


@pytest.mark.asyncio
async def test_fake_producer_records_publishes_and_ensures_once() -> None:
    producer = FakeProducer()
    await producer.ensure_stream(["a.>"])
    seq = await producer.publish("a.1", {"x": 1})
    assert seq == 1
    assert producer.published == [("a.1", {"x": 1})]
    assert producer.streams_ensured == 1


@pytest.mark.asyncio
async def test_fake_cache_idempotency_protocol() -> None:
    cache = FakeCache()
    assert await cache.get_json("k") is None
    await cache.set_json("k", {"v": 1})
    assert await cache.get_json("k") == {"v": 1}
    assert await cache.set_json_if_absent("k", 2, ttl=5.0) is False
    assert await cache.set_json_if_absent("other", 2, ttl=5.0) is True
    assert await cache.delete("k", "other", "missing") == 2
    assert await cache.ping() is True
    await cache.aclose()
    assert cache.store == {}


@pytest.mark.asyncio
async def test_loop_guard_returns_result_when_unblocked() -> None:
    assert await assert_loop_not_blocked(_fast) == "ok"


@pytest.mark.asyncio
async def test_loop_guard_fails_on_a_blocking_handler() -> None:
    with pytest.raises(AssertionError, match="event loop blocked"):
        await assert_loop_not_blocked(_blocking, max_lag_s=0.05)
