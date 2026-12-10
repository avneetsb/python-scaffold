"""Unit tests for scaffold-core primitives."""

import pytest
from scaffold_core import (
    ConfigError,
    PoolConfig,
    PoolConfigError,
    ScaffoldError,
    resolve_pool_config,
)


def test_error_hierarchy() -> None:
    err = ConfigError("boom")
    assert isinstance(err, ScaffoldError)
    assert err.component == "config"
    assert "[config] boom" in str(err)


def test_pool_config_rejects_non_positive_max_size() -> None:
    with pytest.raises(PoolConfigError):
        PoolConfig(name="db", max_size=0)


def test_pool_config_rejects_negative_overflow_and_timeout() -> None:
    with pytest.raises(PoolConfigError):
        PoolConfig(name="db", max_size=5, max_overflow=-1)
    with pytest.raises(PoolConfigError):
        PoolConfig(name="db", max_size=5, timeout=0)


def test_resolve_pool_config_default(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("SCAFFOLD_DB_POOL_SIZE", raising=False)
    cfg = resolve_pool_config("db", default_size=10)
    assert cfg.max_size == 10


def test_resolve_pool_config_env_override(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("SCAFFOLD_DB_POOL_SIZE", "13")
    cfg = resolve_pool_config("db", default_size=10)
    assert cfg.max_size == 13


def test_resolve_pool_config_rejects_garbage(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("SCAFFOLD_DB_POOL_SIZE", "lots")
    with pytest.raises(PoolConfigError):
        resolve_pool_config("db", default_size=10)
