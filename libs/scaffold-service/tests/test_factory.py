"""create_service_app: liveness, pluggable readiness, metrics, lifespan, errors."""

from fastapi import FastAPI
from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app


def _app(**kwargs: object) -> FastAPI:
    return create_service_app(title="svc", version="0.1.0", description="test", **kwargs)  # type: ignore[arg-type]


def test_factory_liveness_is_ok() -> None:
    with TestClient(_app()) as client:
        resp = client.get("/health/live")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_factory_readiness_passes_when_checks_pass() -> None:
    async def db() -> bool:
        return True

    with TestClient(_app(readiness_checks={"db": db})) as client:
        resp = client.get("/health/ready")
    assert resp.status_code == 200
    assert resp.json()["checks"] == {"db": "ok"}


def test_factory_readiness_503_names_failing_check() -> None:
    async def cache() -> bool:
        raise ConnectionError("redis down")

    with TestClient(_app(readiness_checks={"cache": cache})) as client:
        resp = client.get("/health/ready")
    assert resp.status_code == 503
    assert resp.json()["checks"]["cache"].startswith("error")


def test_factory_serves_prometheus_metrics_after_traffic() -> None:
    with TestClient(_app()) as client:
        client.get("/health/live")
        resp = client.get("/metrics")
    assert resp.status_code == 200
    assert "http_requests_total" in resp.text


def test_factory_runs_lifespan_hooks_in_order() -> None:
    events: list[str] = []

    async def startup() -> None:
        events.append("up")

    async def shutdown() -> None:
        events.append("down")

    with TestClient(_app(on_startup=[startup], on_shutdown=[shutdown])):
        assert events == ["up"]
    assert events == ["up", "down"]


def test_factory_unhandled_error_is_json_500() -> None:
    app = _app()

    @app.get("/boom")
    async def boom() -> None:
        raise RuntimeError("secret internals")

    with TestClient(app, raise_server_exceptions=False) as client:
        resp = client.get("/boom")
    assert resp.status_code == 500
    assert resp.headers["content-type"].startswith("application/problem+json")
    assert resp.json()["status"] == 500
    assert resp.json()["detail"] == "unexpected server error"
    assert "secret internals" not in resp.text
