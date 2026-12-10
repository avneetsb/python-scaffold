"""Integration tests against the live compose stack.

Opt-in: ``RUN_INTEGRATION=1 uv run pytest services/example-service/tests/test_integration.py``
Requires the stack from ``make up`` (postgres/TimescaleDB, redis, nats reachable
per the environment, defaults match .env.example).
"""

from __future__ import annotations

import asyncio
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

pytestmark = pytest.mark.skipif(
    os.environ.get("RUN_INTEGRATION") != "1",
    reason="set RUN_INTEGRATION=1 to run against the live stack",
)

SERVICE_DIR = Path(__file__).resolve().parents[1]
DB_NAME = "scaffold_itest"


def _admin_dsn() -> str:
    user = os.environ.get("POSTGRES_USER", "scaffold")
    password = os.environ.get("POSTGRES_PASSWORD", "change-me")
    host = os.environ.get("POSTGRES_HOST", "localhost")
    port = os.environ.get("POSTGRES_PORT", "5432")
    return f"postgresql+asyncpg://{user}:{password}@{host}:{port}/postgres"


def _admin_engine() -> Any:
    return create_async_engine(_admin_dsn(), isolation_level="AUTOCOMMIT")


@pytest.fixture(scope="module")
def migrated_dsn() -> Any:
    """Create a scratch database, run migrations on it, drop it afterwards."""

    async def setup_db() -> None:
        admin = _admin_engine()
        async with admin.connect() as conn:
            await conn.execute(text(f'DROP DATABASE IF EXISTS "{DB_NAME}"'))
            await conn.execute(text(f'CREATE DATABASE "{DB_NAME}"'))
        await admin.dispose()

    asyncio.run(setup_db())
    env = {**os.environ, "DATABASE_URL": f"{_admin_dsn().rsplit('/', 1)[0]}/{DB_NAME}"}
    proc = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=SERVICE_DIR,
        env=env,
        capture_output=True,
        text=True,
        timeout=180,
    )
    assert proc.returncode == 0, proc.stderr

    async def teardown() -> None:
        admin = _admin_engine()
        async with admin.connect() as conn:
            await conn.execute(text(f'DROP DATABASE IF EXISTS "{DB_NAME}"'))
        await admin.dispose()

    yield f"{_admin_dsn().rsplit('/', 1)[0]}/{DB_NAME}"
    asyncio.run(teardown())


def test_migrated_schema_has_tables_and_hypertable(migrated_dsn: str) -> None:
    """Contract: migrations run clean on a fresh database; hypertable created."""

    async def check() -> None:
        engine = create_async_engine(migrated_dsn)
        try:
            async with engine.connect() as conn:
                tables = (
                    (
                        await conn.execute(
                            text("SELECT tablename FROM pg_tables WHERE schemaname='public'")
                        )
                    )
                    .scalars()
                    .all()
                )
                assert "item" in tables
                assert "metric_sample" in tables
                hyper = (
                    await conn.execute(
                        text(
                            "SELECT 1 FROM timescaledb_information.hypertables "
                            "WHERE hypertable_name='metric_sample'"
                        )
                    )
                ).scalar()
                assert hyper == 1
        finally:
            await engine.dispose()

    asyncio.run(check())


def test_crud_through_api_on_live_postgres(migrated_dsn: str) -> None:
    from example_service.config import Settings
    from example_service.deps import AppState
    from example_service.main import create_app
    from fastapi.testclient import TestClient
    from scaffold_core import PoolConfig
    from scaffold_db import create_pooled_engine
    from sqlalchemy.ext.asyncio import async_sessionmaker

    engine = create_pooled_engine(migrated_dsn, PoolConfig(name="db", max_size=4))
    sessions = async_sessionmaker(engine, expire_on_commit=False)
    state = AppState(
        settings=Settings(postgres_dsn=migrated_dsn, nats_url=""),
        engine=engine,
        sessions=sessions,
        cache=None,
    )
    app = create_app(state=state)
    with TestClient(app) as client:
        created = client.post("/items", json={"name": "live-widget", "description": "via API"})
        assert created.status_code == 201
        item_id = created.json()["id"]
        assert client.get(f"/items/{item_id}").json()["name"] == "live-widget"
        assert client.delete(f"/items/{item_id}").status_code == 204


def test_cache_roundtrip_live_redis() -> None:
    from scaffold_cache import RedisCache
    from scaffold_core import PoolConfig

    url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")

    async def roundtrip() -> None:
        cache = RedisCache.from_url(url, PoolConfig(name="cache", max_size=4))
        try:
            await cache.set_json("itest:key", {"ok": True}, ttl=30)
            assert await cache.get_json("itest:key") == {"ok": True}
            assert await cache.delete("itest:key") == 1
        finally:
            await cache.aclose()

    asyncio.run(roundtrip())


def test_event_roundtrip_live_nats() -> None:
    import nats
    from scaffold_queue import EventProducer

    url = os.environ.get("NATS_URL", "nats://localhost:4222")

    async def roundtrip() -> None:
        conn = await nats.connect(url)
        try:
            js = conn.jetstream()
            producer = EventProducer(js, stream="events")
            await producer.ensure_stream()
            sequence = await producer.publish("events.itest", {"hello": "world"})
            assert sequence >= 1
            sub = await js.subscribe("events.itest", durable="itest-consumer")
            try:
                msg = await asyncio.wait_for(sub.next_msg(), timeout=10)
                assert b'"hello"' in msg.data
                await msg.ack()
            finally:
                await sub.unsubscribe()
        finally:
            await conn.close()

    asyncio.run(roundtrip())
