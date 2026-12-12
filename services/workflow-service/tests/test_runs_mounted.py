"""The live workflow-service app serves the run API (scaffold-ogp.5.3.7)."""

from __future__ import annotations

import importlib

import pytest


def test_runs_mounted_openapi_lists_run_routes(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "sqlite+aiosqlite:///:memory:")
    main = importlib.import_module("workflow_service.main")
    spec = main.create_app().openapi()
    assert "/runs" in spec["paths"]
    assert "/runs/{run_id}/events" in spec["paths"]
