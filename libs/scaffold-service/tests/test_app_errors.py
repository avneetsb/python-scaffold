"""Every error create_service_app returns is an RFC 9457 problem (API conventions)."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from scaffold_core import ScaffoldError, ServiceUnavailableError
from scaffold_service.app import create_service_app

PROBLEM = "application/problem+json"


def _app() -> FastAPI:
    app = create_service_app(title="svc", version="0.1.0", description="test")

    @app.get("/platform/unavailable")
    async def unavailable() -> None:
        raise ServiceUnavailableError("db down")

    @app.get("/platform/base")
    async def base() -> None:
        raise ScaffoldError("disk full")

    @app.get("/http/missing")
    async def missing() -> None:
        raise HTTPException(status_code=404, detail="no such item")

    @app.get("/numbers")
    async def numbers(n: int) -> dict[str, int]:
        return {"n": n}

    @app.get("/boom")
    async def boom() -> None:
        raise RuntimeError("secret internals")

    return app


def test_platform_error_uses_its_declared_status_as_a_problem() -> None:
    with TestClient(_app(), raise_server_exceptions=False) as client:
        resp = client.get("/platform/unavailable", headers={"X-Correlation-ID": "req-1"})
    assert resp.status_code == 503
    assert resp.headers["content-type"].startswith(PROBLEM)
    body = resp.json()
    assert body["status"] == 503
    assert body["title"] == "Service Unavailable"
    assert body["detail"] == "a platform error occurred"
    assert body["instance"] == "/platform/unavailable"
    assert body["correlation_id"] == "req-1"


def test_base_platform_error_defaults_to_500() -> None:
    with TestClient(_app(), raise_server_exceptions=False) as client:
        resp = client.get("/platform/base")
    assert resp.status_code == 500
    assert resp.json()["status"] == 500
    assert "disk full" not in resp.text


def test_http_exception_becomes_a_problem_with_its_detail() -> None:
    with TestClient(_app()) as client:
        resp = client.get("/http/missing")
    assert resp.status_code == 404
    assert resp.headers["content-type"].startswith(PROBLEM)
    assert resp.json()["detail"] == "no such item"
    assert resp.json()["title"] == "Not Found"


def test_unknown_route_is_a_problem_not_an_html_page() -> None:
    with TestClient(_app()) as client:
        resp = client.get("/no/such/route")
    assert resp.status_code == 404
    assert resp.headers["content-type"].startswith(PROBLEM)


def test_validation_error_is_a_422_problem_with_the_errors_extension() -> None:
    with TestClient(_app()) as client:
        resp = client.get("/numbers", params={"n": "abc"}, headers={"X-Correlation-ID": "req-2"})
    assert resp.status_code == 422
    assert resp.headers["content-type"].startswith(PROBLEM)
    body = resp.json()
    assert body["status"] == 422
    assert body["correlation_id"] == "req-2"
    assert isinstance(body["errors"], list)
    assert body["errors"][0]["loc"] == ["query", "n"]


def test_unhandled_error_is_a_500_problem_that_hides_internals() -> None:
    with TestClient(_app(), raise_server_exceptions=False) as client:
        resp = client.get("/boom", headers={"X-Correlation-ID": "req-3"})
    assert resp.status_code == 500
    assert resp.headers["content-type"].startswith(PROBLEM)
    body = resp.json()
    assert body["detail"] == "unexpected server error"
    assert body["correlation_id"] == "req-3"
    assert "secret internals" not in resp.text
