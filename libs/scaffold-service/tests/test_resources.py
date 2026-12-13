"""Service resource container: lifecycle, readiness and empty build (scaffold-7xi.2.16)."""

from __future__ import annotations

from typing import cast

from scaffold_cache import RedisCache
from scaffold_service.resources import ServiceResources, build_resources
from scaffold_service.testing import FakeCache, FakeProducer


def _cache() -> RedisCache:
    return cast(RedisCache, FakeCache())


async def test_resources_startup_ensures_the_stream_when_a_producer_is_set() -> None:
    producer = FakeProducer()
    resources = ServiceResources(producer=producer)
    await resources.startup()
    assert producer.streams_ensured == 1


async def test_resources_startup_without_producer_is_a_no_op() -> None:
    await ServiceResources().startup()


async def test_resources_shutdown_closes_cache_and_is_idempotent() -> None:
    cache = _cache()
    resources = ServiceResources(cache=cache)
    await resources.shutdown()
    assert resources.cache is None
    await resources.shutdown()  # safe to call again


async def test_resources_readiness_lists_only_configured_resources() -> None:
    assert ServiceResources().readiness_checks() == {}
    checks = ServiceResources(cache=_cache()).readiness_checks()
    assert set(checks) == {"cache"}
    assert await checks["cache"]() is True


def test_resources_build_with_nothing_configured_is_empty() -> None:
    resources = build_resources()
    assert resources.engine is None
    assert resources.sessions is None
    assert resources.cache is None
    assert resources.readiness_checks() == {}


def test_resources_build_creates_only_the_configured_cache() -> None:
    resources = build_resources(redis_url="redis://localhost:6379/0", cache_pool_size=3)
    assert resources.cache is not None
    assert resources.engine is None
    assert isinstance(resources.cache, RedisCache)
    assert resources.cache.config.max_size == 3
