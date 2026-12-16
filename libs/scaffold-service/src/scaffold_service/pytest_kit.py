"""Pytest fixtures for generated services (scaffold-7xi.2.15).

Register once in a service's conftest with ``pytest_plugins = ["scaffold_service.pytest_kit"]``,
or rely on the pytest11 entry point shipped by the scaffold-service distribution.
Fixtures: ``fake_cache`` (an in-memory cache), ``client_for_app`` (a factory that opens a
TestClient for any FastAPI app and closes every client at teardown), ``ephemeral_engine``
(a disposed-after-the-test in-memory SQLite engine) and ``make_app_state`` (builds a
service state object over the ephemeral engine, applying the caller's base metadata).
"""

from __future__ import annotations

from collections.abc import AsyncIterator, Awaitable, Callable, Iterator
from typing import Any

import pytest
import pytest_asyncio
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import MetaData
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from scaffold_service.testing import FakeCache

# ``make_app_state`` builds ``(state_cls, settings, metadata)`` into a live state object.
type MakeAppState = Callable[..., Awaitable[Any]]
type ClientForApp = Callable[[FastAPI], TestClient]


@pytest.fixture()
def fake_cache() -> FakeCache:
    return FakeCache()


@pytest.fixture()
def client_for_app() -> Iterator[ClientForApp]:
    opened: list[TestClient] = []

    def open_client(app: FastAPI) -> TestClient:
        client = TestClient(app)
        client.__enter__()
        opened.append(client)
        return client

    yield open_client
    for client in opened:
        client.__exit__(None, None, None)


@pytest_asyncio.fixture()
async def ephemeral_engine() -> AsyncIterator[AsyncEngine]:
    """In-memory SQLite engine (static pool) disposed after the test."""
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    try:
        yield engine
    finally:
        await engine.dispose()


@pytest_asyncio.fixture()
async def make_app_state(
    ephemeral_engine: AsyncEngine, fake_cache: FakeCache
) -> AsyncIterator[MakeAppState]:
    """Factory building a service state over the ephemeral engine.

    Applies the caller's ``metadata`` (the service's own ``Base.metadata``), wires the
    kit cache and leaves ``producer`` unset unless the caller supplies a fake.
    """

    async def build(
        state_cls: type[Any], settings: Any, metadata: MetaData, *, producer: Any = None
    ) -> Any:
        async with ephemeral_engine.begin() as conn:
            await conn.run_sync(metadata.create_all)
        sessions = async_sessionmaker(ephemeral_engine, expire_on_commit=False)
        return state_cls(
            settings=settings,
            engine=ephemeral_engine,
            sessions=sessions,
            cache=fake_cache,
            producer=producer,
        )

    yield build
