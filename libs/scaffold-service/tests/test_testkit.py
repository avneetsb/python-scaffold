"""The shared pytest kit serves fakes and client fixtures to services (scaffold-7xi.2.15)."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from typing import Any

from fastapi import FastAPI
from scaffold_service.pytest_kit import MakeAppState
from scaffold_service.testing import FakeCache
from sqlalchemy import Column, Integer, MetaData, Table
from sqlalchemy.ext.asyncio import AsyncEngine


def test_testkit_fake_cache_round_trips() -> None:
    cache = FakeCache()

    async def run() -> tuple[object, int, bool]:
        await cache.set_json("k", {"v": 1})
        value = await cache.get_json("k")
        removed = await cache.delete("k", "missing")
        return value, removed, await cache.ping()

    value, removed, alive = asyncio.run(run())
    assert value == {"v": 1}
    assert removed == 1
    assert alive is True


def test_testkit_fake_cache_set_json_if_absent_reserves_once(fake_cache: FakeCache) -> None:
    async def run() -> tuple[bool, bool]:
        first = await fake_cache.set_json_if_absent("k", {"a": 1}, ttl=30)
        second = await fake_cache.set_json_if_absent("k", {"b": 2}, ttl=30)
        return first, second

    assert asyncio.run(run()) == (True, False)


def test_testkit_fake_cache_fixture_is_fresh_per_test(fake_cache: FakeCache) -> None:
    assert fake_cache.store == {}


def test_testkit_client_for_app_serves_routes(
    client_for_app: Any,
) -> None:
    app = FastAPI()

    @app.get("/ping")
    async def ping() -> dict[str, str]:
        return {"ok": "yes"}

    client = client_for_app(app)
    response = client.get("/ping")
    assert response.status_code == 200
    assert response.json() == {"ok": "yes"}


def test_testkit_ephemeral_engine_round_trips(ephemeral_engine: AsyncEngine) -> None:
    async def scalar() -> int:
        async with ephemeral_engine.connect() as conn:
            return int(
                await conn.run_sync(
                    lambda sync_conn: sync_conn.exec_driver_sql("select 1").scalar_one()
                )
            )

    assert asyncio.run(scalar()) == 1


def test_testkit_make_app_state_applies_metadata_and_wires_fakes(
    make_app_state: MakeAppState,
) -> None:
    @dataclass
    class ToyState:
        settings: Any
        engine: AsyncEngine
        sessions: Any
        cache: Any
        producer: Any

    metadata = MetaData()
    Table("toy", metadata, Column("id", Integer, primary_key=True))

    async def build() -> tuple[int, bool, bool]:
        state = await make_app_state(ToyState, object(), metadata)
        async with state.engine.connect() as conn:
            count = int(
                await conn.run_sync(
                    lambda sync_conn: sync_conn.exec_driver_sql(
                        "select count(*) from toy"
                    ).scalar_one()
                )
            )
        return count, isinstance(state.cache, FakeCache), state.producer is None

    assert asyncio.run(build()) == (0, True, True)
