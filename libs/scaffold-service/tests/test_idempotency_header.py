"""require_idempotency_key: the header is required on unsafe routes (scaffold-7xi.2.7)."""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app
from scaffold_service.idempotency import require_idempotency_key


def _app() -> FastAPI:
    app = create_service_app(title="t", version="0.0.0", description="d")

    @app.post("/things")
    async def create(key: Annotated[str, Depends(require_idempotency_key)]) -> dict[str, str]:
        return {"key": key}

    return app


def test_idempotency_header_missing_is_400_problem_json() -> None:
    with TestClient(_app()) as client:
        response = client.post("/things")
    assert response.status_code == 400
    assert response.headers["content-type"].startswith("application/problem+json")


def test_idempotency_header_present_reaches_the_route() -> None:
    with TestClient(_app()) as client:
        response = client.post("/things", headers={"Idempotency-Key": "abc-1"})
    assert response.status_code == 200
    assert response.json() == {"key": "abc-1"}
