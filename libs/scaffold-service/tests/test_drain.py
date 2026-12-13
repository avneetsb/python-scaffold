"""Readiness reports not-ready while a service drains on shutdown (scaffold-7xi.2.12)."""

from __future__ import annotations

from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app


def test_drain_ready_is_200_while_serving() -> None:
    app = create_service_app(title="t", version="0.0.0", description="d")
    with TestClient(app) as client:
        response = client.get("/health/ready")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_drain_ready_is_503_draining_when_flag_is_set() -> None:
    app = create_service_app(title="t", version="0.0.0", description="d")
    app.state.draining = True
    with TestClient(app) as client:
        response = client.get("/health/ready")
    assert response.status_code == 503
    assert response.json() == {"status": "draining"}


def test_drain_flag_is_set_before_shutdown_hooks_run() -> None:
    observed: list[bool] = []

    async def hook() -> None:
        observed.append(app.state.draining)

    app = create_service_app(title="t", version="0.0.0", description="d", on_shutdown=[hook])
    with TestClient(app):
        assert getattr(app.state, "draining", False) is False
    assert observed == [True]
