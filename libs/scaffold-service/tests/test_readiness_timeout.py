"""Readiness: checks run concurrently under a per-check budget (scaffold-7xi.2.4)."""

from __future__ import annotations

import asyncio
import time

import pytest
from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app


def _app(checks: dict[str, object]) -> TestClient:
    app = create_service_app(
        title="svc",
        version="0.1.0",
        description="test",
        readiness_checks=checks,  # type: ignore[arg-type]
    )
    return TestClient(app)


async def _hangs() -> bool:
    await asyncio.sleep(3600)
    return True


async def _ok() -> bool:
    return True


def test_hung_check_is_reported_as_timeout_within_its_budget(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("READINESS_CHECK_TIMEOUT_S", "0.2")
    started = time.monotonic()
    with _app({"db": _hangs, "cache": _ok}) as client:
        resp = client.get("/health/ready")
    elapsed = time.monotonic() - started
    assert resp.status_code == 503
    assert resp.json()["checks"] == {"db": "timeout", "cache": "ok"}
    assert elapsed < 3.0


def test_slow_checks_run_concurrently_not_one_after_another(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("READINESS_CHECK_TIMEOUT_S", raising=False)

    async def slow_a() -> bool:
        await asyncio.sleep(1.0)
        return True

    async def slow_b() -> bool:
        await asyncio.sleep(1.0)
        return True

    started = time.monotonic()
    with _app({"a": slow_a, "b": slow_b}) as client:
        resp = client.get("/health/ready")
    elapsed = time.monotonic() - started
    assert resp.status_code == 200
    assert resp.json()["checks"] == {"a": "ok", "b": "ok"}
    assert elapsed < 1.5


def test_a_failing_check_still_names_its_exception(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("READINESS_CHECK_TIMEOUT_S", raising=False)

    async def broken() -> bool:
        raise ConnectionError("redis down")

    with _app({"cache": broken}) as client:
        resp = client.get("/health/ready")
    assert resp.status_code == 503
    assert resp.json()["checks"] == {"cache": "error: ConnectionError"}


def test_an_invalid_budget_fails_at_startup_naming_the_variable(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("READINESS_CHECK_TIMEOUT_S", "soon")
    with pytest.raises(Exception, match="READINESS_CHECK_TIMEOUT_S"):
        create_service_app(title="svc", version="0.1.0", description="test")
