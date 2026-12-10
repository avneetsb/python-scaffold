"""API tests: every endpoint + error/edge cases, against in-memory SQLite."""

from __future__ import annotations

from typing import Any, cast

from example_service.api import ITEMS_CACHE_KEY
from example_service.deps import get_db
from example_service.main import create_app
from fastapi.testclient import TestClient


class FakeProducer:
    """Duck-typed stand-in for EventProducer."""

    def __init__(self) -> None:
        self.published: list[tuple[str, dict[str, Any]]] = []

    async def publish(self, subject: str, payload: dict[str, Any]) -> int:
        self.published.append((subject, payload))
        return len(self.published)


def test_health_reports_dependency_status(client: Any) -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["checks"]["database"] == "ok"
    assert body["checks"]["cache"] == "ok"
    assert body["checks"]["queue"] == "disabled"


def test_item_crud_roundtrip(client: Any) -> None:
    created = client.post("/items", json={"name": "widget", "description": "a widget"})
    assert created.status_code == 201
    item_id = created.json()["id"]

    fetched = client.get(f"/items/{item_id}")
    assert fetched.status_code == 200
    assert fetched.json()["name"] == "widget"

    listed = client.get("/items")
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    updated = client.put(f"/items/{item_id}", json={"name": "widget2", "description": None})
    assert updated.status_code == 200
    assert updated.json()["name"] == "widget2"

    deleted = client.delete(f"/items/{item_id}")
    assert deleted.status_code == 204
    assert client.get(f"/items/{item_id}").status_code == 404


def test_duplicate_item_name_conflicts(client: Any) -> None:
    assert client.post("/items", json={"name": "dup"}).status_code == 201
    resp = client.post("/items", json={"name": "dup"})
    assert resp.status_code == 409


def test_item_validation_error(client: Any) -> None:
    resp = client.post("/items", json={"name": ""})
    assert resp.status_code == 422


def test_missing_item_404(client: Any) -> None:
    assert client.get("/items/999").status_code == 404
    assert client.delete("/items/999").status_code == 404


def test_list_items_populates_cache(client: Any, app_state: Any) -> None:
    client.post("/items", json={"name": "cached"})
    client.get("/items")
    assert ITEMS_CACHE_KEY in app_state.cache.store


def test_event_ingestion_without_queue_returns_503(client: Any) -> None:
    resp = client.post("/events", json={"type": "ping", "payload": {}})
    assert resp.status_code == 503


def test_event_ingestion_publishes(client: Any, app_state: Any) -> None:
    producer = FakeProducer()
    app_state.producer = cast(Any, producer)
    resp = client.post("/events", json={"type": "ping", "payload": {"n": 1}})
    assert resp.status_code == 202
    assert resp.json() == {"accepted": True, "sequence": 1}
    assert producer.published[0][0] == "events.ping"


def test_event_validation_error(client: Any) -> None:
    assert client.post("/events", json={"type": ""}).status_code == 422


def test_metrics_roundtrip(client: Any) -> None:
    created = client.post("/metrics/samples", json={"name": "cpu", "value": 1.5, "tags": "host=a"})
    assert created.status_code == 201
    listed = client.get("/metrics/samples", params={"name": "cpu"})
    assert listed.status_code == 200
    rows = listed.json()
    assert len(rows) == 1
    assert rows[0]["value"] == 1.5


def test_metrics_limit_validation(client: Any) -> None:
    assert client.get("/metrics/samples", params={"limit": 0}).status_code == 422


def test_openapi_schema_served(client: Any) -> None:
    resp = client.get("/openapi.json")
    assert resp.status_code == 200
    schema = resp.json()
    assert schema["info"]["title"] == "example-service"
    for path in ("/health", "/items", "/items/{item_id}", "/events", "/metrics/samples"):
        assert path in schema["paths"]


def test_unhandled_error_returns_json(app_state: Any) -> None:
    async def broken_db() -> Any:
        raise RuntimeError("db down")

    app = create_app(state=app_state)
    app.dependency_overrides[get_db] = broken_db
    with TestClient(app, raise_server_exceptions=False) as test_client:
        resp = test_client.get("/items")
    assert resp.status_code == 500
    assert resp.json()["error"] == "internal_error"
