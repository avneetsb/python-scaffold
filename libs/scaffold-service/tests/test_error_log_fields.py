"""Every 5xx problem is logged once with status, route and problem_type fields (2.4.3)."""

from __future__ import annotations

import json
import logging

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from scaffold_core import ServiceUnavailableError
from scaffold_service.app import create_service_app
from scaffold_service.logging import _JsonFormatter


def _app() -> FastAPI:
    app = create_service_app(title="svc", version="0.1.0", description="test")

    @app.get("/boom")
    async def boom() -> None:
        raise RuntimeError("secret internals")

    @app.get("/platform/unavailable")
    async def unavailable() -> None:
        raise ServiceUnavailableError("db down")

    return app


def test_unhandled_error_is_logged_once_with_structured_fields(
    caplog: pytest.LogCaptureFixture,
) -> None:
    with (
        caplog.at_level(logging.ERROR, logger="scaffold_service.app"),
        TestClient(_app(), raise_server_exceptions=False) as client,
    ):
        response = client.get("/boom")
    assert response.status_code == 500
    records = [r for r in caplog.records if r.getMessage().startswith("unhandled error")]
    assert len(records) == 1
    record = records[0]
    assert record.status == 500  # type: ignore[attr-defined]
    assert record.route == "/boom"  # type: ignore[attr-defined]
    assert record.problem_type == "about:blank"  # type: ignore[attr-defined]


def test_platform_5xx_is_logged_with_its_declared_status(
    caplog: pytest.LogCaptureFixture,
) -> None:
    with (
        caplog.at_level(logging.ERROR, logger="scaffold_service.app"),
        TestClient(_app(), raise_server_exceptions=False) as client,
    ):
        response = client.get("/platform/unavailable")
    assert response.status_code == 503
    records = [r for r in caplog.records if r.getMessage().startswith("scaffold error")]
    assert len(records) == 1
    assert records[0].status == 503  # type: ignore[attr-defined]
    assert records[0].route == "/platform/unavailable"  # type: ignore[attr-defined]


def test_json_formatter_emits_the_problem_fields() -> None:
    record = logging.LogRecord(
        name="scaffold_service.app",
        level=logging.ERROR,
        pathname=__file__,
        lineno=1,
        msg="unhandled error on %s %s",
        args=("GET", "/boom"),
        exc_info=None,
    )
    record.status = 500
    record.route = "/boom"
    record.problem_type = "about:blank"
    payload = json.loads(_JsonFormatter("svc").format(record))
    assert payload["status"] == 500
    assert payload["route"] == "/boom"
    assert payload["problem_type"] == "about:blank"
    assert payload["service"] == "svc"
