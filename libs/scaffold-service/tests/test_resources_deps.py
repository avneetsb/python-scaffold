"""Resource container paths: readiness, sessions, dependencies and engine shutdown (2.16)."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any, cast

import pytest
from scaffold_cache import RedisCache
from scaffold_service.resources import (
    ServiceResources,
    get_cache,
    get_db,
    get_producer,
    get_resources,
)
from scaffold_service.testing import FakeCache, FakeProducer
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine


def _request(resources: ServiceResources) -> Any:
    return SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(resources=resources)))


@pytest.fixture()
async def sqlite_resources() -> Any:
    engine = create_async_engine("sqlite+aiosqlite://")
    resources = ServiceResources(engine=engine, sessions=async_sessionmaker(engine))
    yield resources
    await resources.shutdown()


async def test_resources_database_readiness_runs_a_query(
    sqlite_resources: ServiceResources,
) -> None:
    checks = sqlite_resources.readiness_checks()
    assert set(checks) == {"database"}
    assert await checks["database"]() is True


async def test_resources_get_db_yields_a_session(sqlite_resources: ServiceResources) -> None:
    generator = get_db(_request(sqlite_resources))
    session = await generator.__anext__()
    assert session is not None
    with pytest.raises(StopAsyncIteration):
        await generator.__anext__()


async def test_resources_get_db_without_sessions_raises() -> None:
    generator = get_db(_request(ServiceResources()))
    with pytest.raises(RuntimeError, match="database not configured"):
        await generator.__anext__()


async def test_resources_shutdown_disposes_the_engine(sqlite_resources: ServiceResources) -> None:
    await sqlite_resources.shutdown()
    assert sqlite_resources.engine is None
    assert sqlite_resources.sessions is None


def test_resources_get_resources_returns_the_container() -> None:
    resources = ServiceResources()
    assert get_resources(_request(resources)) is resources


def test_resources_get_cache_returns_the_cache() -> None:
    cache = cast(RedisCache, FakeCache())
    assert get_cache(_request(ServiceResources(cache=cache))) is cache


def test_resources_get_cache_without_cache_raises() -> None:
    with pytest.raises(RuntimeError, match="cache not configured"):
        get_cache(_request(ServiceResources()))


def test_resources_get_producer_returns_the_producer() -> None:
    producer = FakeProducer()
    assert get_producer(_request(ServiceResources(producer=producer))) is producer


def test_resources_get_producer_without_producer_raises() -> None:
    with pytest.raises(RuntimeError, match="event producer not configured"):
        get_producer(_request(ServiceResources()))
