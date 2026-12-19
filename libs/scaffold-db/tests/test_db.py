"""Unit tests for scaffold-db (engines are lazy: no live database needed)."""

from typing import Any

import pytest
from scaffold_core import PoolConfig, PoolConfigError
from scaffold_db import NAMING_CONVENTION, Base, create_pooled_engine

DB_URL = "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"


async def test_engine_carries_explicit_pool_limits() -> None:
    engine = create_pooled_engine(
        DB_URL, PoolConfig(name="db", max_size=7, max_overflow=3, timeout=12.0)
    )
    try:
        pool: Any = engine.pool
        assert pool.size() == 7
        assert pool.timeout() == 12.0
        assert pool._max_overflow == 3
    finally:
        await engine.dispose()


def test_pool_config_validation() -> None:
    with pytest.raises(PoolConfigError):
        PoolConfig(name="db", max_size=-1)


def test_base_has_naming_convention() -> None:
    assert Base.metadata.naming_convention == NAMING_CONVENTION
    assert "pk_%(table_name)s" in NAMING_CONVENTION.values()


def test_timeout_engine_options_guard_dropped_and_runaway_connections(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Pool survives dropped connections (pre_ping, recycle) and runaway queries."""
    from scaffold_db import engine as engine_module

    captured: dict[str, object] = {}

    def fake_create(url: str, **kwargs: object) -> object:
        captured.update(kwargs)
        return object()

    monkeypatch.setattr(engine_module, "create_async_engine", fake_create)
    create_pooled_engine(DB_URL, PoolConfig(name="db", max_size=5))

    assert captured["pool_pre_ping"] is True
    assert isinstance(captured["pool_recycle"], int)
    assert captured["pool_recycle"] > 0
    connect_args = captured["connect_args"]
    assert isinstance(connect_args, dict)
    server_settings = connect_args["server_settings"]
    assert server_settings["statement_timeout"] == "30000"
