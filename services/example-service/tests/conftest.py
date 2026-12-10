"""Test fixtures: in-memory SQLite app with fake cache/queue (no live infra)."""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any, cast

import pytest
import pytest_asyncio
from example_service.config import Settings
from example_service.deps import AppState
from example_service.main import create_app
from fastapi.testclient import TestClient
from scaffold_db import Base
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool


class FakeCache:
    """Duck-typed stand-in for RedisCache."""

    def __init__(self) -> None:
        self.store: dict[str, Any] = {}

    async def get_json(self, key: str) -> Any:
        return self.store.get(key)

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None:
        self.store[key] = value

    async def delete(self, *keys: str) -> int:
        return sum(1 for k in keys if self.store.pop(k, None) is not None)

    async def ping(self) -> bool:
        return True

    async def aclose(self) -> None:
        self.store.clear()


@pytest_asyncio.fixture()
async def app_state() -> AsyncIterator[Any]:
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    sessions = async_sessionmaker(engine, expire_on_commit=False)
    state = AppState(
        settings=Settings(nats_url=""),
        engine=engine,
        sessions=sessions,
        cache=cast(Any, FakeCache()),
        producer=None,
    )
    yield state
    await engine.dispose()


@pytest.fixture()
def client(app_state: Any) -> Any:
    app = create_app(state=app_state)
    with TestClient(app) as test_client:
        yield test_client
