"""Schema-per-service: migrations keep their own version table and schema (scaffold-ogp.3.2.4)."""

from pathlib import Path

import pytest

SERVICE_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SERVICE_ROOT.parents[1]


def test_migration_env_scopes_version_table_to_service_schema() -> None:
    env_py = (SERVICE_ROOT / "migrations" / "env.py").read_text()
    assert "version_table_schema=SERVICE_SCHEMA" in env_py
    assert 'os.environ.get("SERVICE_SCHEMA", "example_service")' in env_py


def test_migration_env_imports_asyncio_it_uses() -> None:
    env_py = (SERVICE_ROOT / "migrations" / "env.py").read_text()
    assert "import asyncio" in env_py


def test_postgres_init_creates_service_schema() -> None:
    init_sql = (REPO_ROOT / "infra" / "docker" / "postgres-init.sql").read_text()
    assert "CREATE SCHEMA IF NOT EXISTS example_service" in init_sql


def test_runtime_engine_uses_service_search_path(monkeypatch: pytest.MonkeyPatch) -> None:
    """The API must read the service schema the migrations build, not the public copy."""
    from example_service import deps
    from example_service.config import Settings

    captured: dict[str, object] = {}

    def fake_engine(url: str, config: object, **kwargs: object) -> object:
        captured.update(kwargs)
        return object()

    monkeypatch.setattr(deps, "create_pooled_engine", fake_engine)
    monkeypatch.setattr(deps, "async_sessionmaker", lambda *a, **k: object())
    cache_cls = type("_C", (), {"from_url": staticmethod(lambda *a, **k: object())})
    monkeypatch.setattr(deps, "RedisCache", cache_cls)
    deps.build_state(Settings(db_schema="example_service"))
    assert captured["search_path"] == "example_service, public"
