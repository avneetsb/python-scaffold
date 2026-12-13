"""Pure ASGI MetricsMiddleware: status, streaming, unmatched label, scrape path (3.9)."""

from __future__ import annotations

from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient
from prometheus_client import REGISTRY
from scaffold_service.metrics import MetricsMiddleware


def _sample(name: str, **labels: str) -> float:
    value = REGISTRY.get_sample_value(name, labels)
    return value or 0.0


def _app() -> FastAPI:
    app = FastAPI()
    app.add_middleware(MetricsMiddleware)

    @app.get("/asgi-ok")
    async def ok() -> dict[str, bool]:
        return {"ok": True}

    @app.get("/asgi-stream")
    async def stream() -> StreamingResponse:
        async def events() -> AsyncIterator[bytes]:
            for i in range(3):
                yield f"data: {i}\n\n".encode()

        return StreamingResponse(events(), media_type="text/event-stream")

    return app


def test_metrics_asgi_records_status_and_route_template() -> None:
    before = _sample("http_requests_total", method="GET", route="/asgi-ok", status="200")
    with TestClient(_app()) as client:
        assert client.get("/asgi-ok").status_code == 200
    after = _sample("http_requests_total", method="GET", route="/asgi-ok", status="200")
    assert after - before == 1


def test_metrics_asgi_streaming_response_is_passed_through_and_counted() -> None:
    before = _sample("http_requests_total", method="GET", route="/asgi-stream", status="200")
    with TestClient(_app()) as client:
        body = client.get("/asgi-stream").text
    assert body == "data: 0\n\ndata: 1\n\ndata: 2\n\n"
    after = _sample("http_requests_total", method="GET", route="/asgi-stream", status="200")
    assert after - before == 1


def test_metrics_asgi_unmatched_route_uses_the_sentinel_label() -> None:
    before = _sample("http_requests_total", method="GET", route="unmatched", status="404")
    with TestClient(_app()) as client:
        assert client.get("/no-such-route").status_code == 404
    after = _sample("http_requests_total", method="GET", route="unmatched", status="404")
    assert after - before == 1


def test_metrics_asgi_scrape_path_is_not_recorded() -> None:
    before = _sample("http_requests_total", method="GET", route="unmatched", status="200")
    app = _app()
    app.add_api_route("/metrics", lambda: {"scrape": True}, include_in_schema=False)
    with TestClient(app) as client:
        assert client.get("/metrics").status_code == 200
    after = _sample("http_requests_total", method="GET", route="unmatched", status="200")
    assert after == before
