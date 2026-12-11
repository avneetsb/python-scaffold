"""Protected routers reject unauthenticated requests; health and metrics stay open
(scaffold-ogp.9.2.2)."""

from __future__ import annotations

from fastapi import APIRouter
from fastapi.testclient import TestClient
from scaffold_auth import hash_key, require_api_key
from scaffold_service.app import create_service_app


def _app(hashes: set[str]) -> TestClient:
    probe = APIRouter(prefix="/probe")

    @probe.get("/data")
    async def data() -> dict[str, str]:
        return {"ok": "yes"}

    app = create_service_app(
        title="t",
        version="0",
        description="d",
        routers=[probe],
        auth=require_api_key(lambda: hashes),
    )
    return TestClient(app)


def test_auth_required_domain_route_rejects_missing_key() -> None:
    client = _app({hash_key("good")})
    assert client.get("/probe/data").status_code == 401


def test_auth_required_domain_route_accepts_valid_key() -> None:
    client = _app({hash_key("good")})
    resp = client.get("/probe/data", headers={"Authorization": "Bearer good"})
    assert resp.status_code == 200


def test_auth_required_health_and_metrics_are_exempt() -> None:
    client = _app({hash_key("good")})
    assert client.get("/health/live").status_code == 200
    assert client.get("/metrics").status_code == 200
