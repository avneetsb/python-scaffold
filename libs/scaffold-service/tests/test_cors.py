"""CORS allowlist and security headers from env (scaffold-ogp.9.1.4)."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app


def _app(monkeypatch: pytest.MonkeyPatch, origins: str | None) -> TestClient:
    if origins is None:
        monkeypatch.delenv("CORS_ORIGINS", raising=False)
    else:
        monkeypatch.setenv("CORS_ORIGINS", origins)
    app = create_service_app(title="t", version="0", description="d")
    return TestClient(app)


def test_cors_allowlisted_origin_gets_cors_headers(monkeypatch: pytest.MonkeyPatch) -> None:
    client = _app(monkeypatch, "https://ui.example.invalid,https://admin.example.invalid")
    resp = client.get("/health/live", headers={"Origin": "https://ui.example.invalid"})
    assert resp.headers.get("access-control-allow-origin") == "https://ui.example.invalid"


def test_cors_unlisted_origin_gets_no_allow_header(monkeypatch: pytest.MonkeyPatch) -> None:
    client = _app(monkeypatch, "https://ui.example.invalid")
    resp = client.get("/health/live", headers={"Origin": "https://evil.example.invalid"})
    assert "access-control-allow-origin" not in resp.headers


def test_cors_unset_means_no_cors_headers(monkeypatch: pytest.MonkeyPatch) -> None:
    client = _app(monkeypatch, None)
    resp = client.get("/health/live", headers={"Origin": "https://ui.example.invalid"})
    assert "access-control-allow-origin" not in resp.headers


def test_cors_security_headers_present_on_every_response(monkeypatch: pytest.MonkeyPatch) -> None:
    client = _app(monkeypatch, None)
    resp = client.get("/health/live")
    assert resp.headers["x-content-type-options"] == "nosniff"
    assert "max-age=" in resp.headers["strict-transport-security"]
