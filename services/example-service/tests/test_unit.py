"""Unit tests: config loading, model shape, error formatting — no HTTP."""

from __future__ import annotations

import pytest
from example_service.config import Settings, load_settings
from example_service.models import Item, MetricSample
from scaffold_core import ConfigError


def test_load_settings_reads_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("POSTGRES_USER", "u1")
    monkeypatch.setenv("POSTGRES_PASSWORD", "p1")
    monkeypatch.setenv("POSTGRES_HOST", "db.internal")
    monkeypatch.setenv("POSTGRES_PORT", "6543")
    monkeypatch.setenv("POSTGRES_DB", "d1")
    monkeypatch.setenv("DATABASE_POOL_SIZE", "5")
    settings = load_settings()
    assert settings.postgres_dsn == "postgresql+asyncpg://u1:p1@db.internal:6543/d1"
    assert settings.db_pool_size == 5


def test_settings_defaults_are_explicit() -> None:
    settings = Settings()
    assert settings.db_pool_size > 0
    assert settings.cache_pool_size > 0
    assert settings.consumer_workers > 0


def test_model_table_names() -> None:
    assert Item.__tablename__ == "item"
    assert MetricSample.__tablename__ == "metric_sample"


def test_metric_sample_pk_includes_time() -> None:
    pk = [c.name for c in MetricSample.__table__.primary_key]
    assert "time" in pk
    assert "name" in pk


def test_config_error_component() -> None:
    assert ConfigError("x").component == "config"


def test_worker_consumer_not_run_in_api_by_default() -> None:
    """The API process must not own the consumer loop unless RUN_CONSUMER_IN_API=1."""
    import asyncio

    from example_service.config import Settings
    from example_service.deps import AppState

    class _Producer:
        async def ensure_stream(self) -> None:
            return None

    async def scenario() -> bool:
        state = AppState(
            settings=Settings(nats_url="nats://unused:4222"),
            producer=_Producer(),  # type: ignore[arg-type]
        )
        await state.startup()
        started = state._consumer_task is not None
        await state.shutdown()
        return started

    assert asyncio.run(scenario()) is False


def test_worker_entrypoint_exposes_run() -> None:
    """A dedicated worker entrypoint owns the consumer loop, in its own process."""
    import inspect

    from example_service import worker

    assert callable(worker.run)
    assert inspect.iscoroutinefunction(worker.run)
