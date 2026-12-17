"""The pytest kit fixtures are exercised here so generated services can
rely on them (scaffold-7xi.7.13)."""

from __future__ import annotations

from typing import Any

import pytest
from fastapi import FastAPI
from scaffold_service.testing import FakeCache
from sqlalchemy import MetaData
from sqlalchemy.ext.asyncio import AsyncEngine


class _State:
    """Minimal service-state stand-in matching make_app_state's constructor contract."""

    def __init__(
        self,
        *,
        settings: Any,
        engine: AsyncEngine,
        sessions: Any,
        cache: Any,
        producer: Any = None,
    ) -> None:
        self.settings = settings
        self.engine = engine
        self.sessions = sessions
        self.cache = cache
        self.producer = producer


def test_fake_cache_is_an_in_memory_cache() -> None:
    cache = FakeCache()
    assert cache.store == {}


def test_client_for_app_serves_and_closes_at_teardown(
    client_for_app: Any,
) -> None:
    app = FastAPI()

    @app.get("/ping")
    def ping() -> dict[str, str]:
        return {"ping": "ok"}

    client = client_for_app(app)
    assert client.get("/ping").json() == {"ping": "ok"}


@pytest.mark.asyncio
async def test_ephemeral_engine_connects_and_disposes(ephemeral_engine: AsyncEngine) -> None:
    async with ephemeral_engine.connect() as conn:
        assert conn.engine is ephemeral_engine


@pytest.mark.asyncio
async def test_make_app_state_builds_state_over_the_engine(
    make_app_state: Any, ephemeral_engine: AsyncEngine, fake_cache: FakeCache
) -> None:
    state = await make_app_state(_State, settings={"x": 1}, metadata=MetaData())
    assert state.engine is ephemeral_engine
    assert state.cache is fake_cache
    assert state.producer is None
    assert state.sessions is not None
