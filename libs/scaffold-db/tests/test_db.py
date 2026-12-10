"""Unit tests for scaffold-db (engines are lazy: no live database needed)."""

import pytest
from scaffold_core import PoolConfig, PoolConfigError
from scaffold_db import NAMING_CONVENTION, Base, create_pooled_engine

DB_URL = "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"


async def test_engine_carries_explicit_pool_limits() -> None:
    engine = create_pooled_engine(
        DB_URL, PoolConfig(name="db", max_size=7, max_overflow=3, timeout=12.0)
    )
    try:
        assert engine.pool.size() == 7
        assert engine.pool.timeout() == 12.0
        assert engine.pool._max_overflow == 3
    finally:
        await engine.dispose()


def test_pool_config_validation() -> None:
    with pytest.raises(PoolConfigError):
        PoolConfig(name="db", max_size=-1)


def test_base_has_naming_convention() -> None:
    assert Base.metadata.naming_convention == NAMING_CONVENTION
    assert "pk_%(table_name)s" in NAMING_CONVENTION.values()
