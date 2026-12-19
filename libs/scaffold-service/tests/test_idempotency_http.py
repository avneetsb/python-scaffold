"""Idempotency-Key over HTTP: replay, 422 conflict and 409 in-progress as problem+json (2.7)."""

from __future__ import annotations

from typing import Any, cast

from fastapi import FastAPI, Request
from fastapi.testclient import TestClient
from scaffold_cache.cache import RedisCache
from scaffold_core.pooling import PoolConfig
from scaffold_service.app import create_service_app
from scaffold_service.idempotency import (
    IdempotencyConflictError,
    IdempotencyInProgressError,
    body_fingerprint,
    run_idempotent,
)


class _Redis:
    """In-memory async client with the get/set/delete surface RedisCache uses."""

    def __init__(self) -> None:
        self.data: dict[str, str] = {}

    async def get(self, key: str) -> str | None:
        return self.data.get(key)

    async def set(
        self,
        key: str,
        value: str,
        ex: float | None = None,
        px: float | None = None,
        nx: bool = False,
    ) -> bool | None:
        if nx and key in self.data:
            return None
        self.data[key] = value
        return True

    async def delete(self, *keys: str) -> int:
        return sum(1 for k in keys if self.data.pop(k, None) is not None)


def _app_with_post(cache: RedisCache) -> FastAPI:
    app = create_service_app(title="t", version="0.0.0", description="d")

    @app.post("/orders")
    async def create_order(request: Request) -> dict[str, Any]:
        key = request.headers.get("Idempotency-Key", "")
        body = await request.body()

        async def produce() -> dict[str, Any]:
            return {"order": len(body)}

        response, _ = await run_idempotent(cache, key, body_fingerprint(body), produce, ttl=60)
        return cast(dict[str, Any], response)

    @app.post("/busy")
    async def busy() -> None:
        raise IdempotencyInProgressError("busy")

    @app.post("/reused")
    async def reused() -> None:
        raise IdempotencyConflictError("reused")

    return app


def test_idempotency_http_replays_same_key_and_body() -> None:
    cache = RedisCache(cast(Any, _Redis()), PoolConfig(name="cache", max_size=20))
    with TestClient(_app_with_post(cache)) as client:
        first = client.post("/orders", headers={"Idempotency-Key": "k-1"}, content=b"abc")
        second = client.post("/orders", headers={"Idempotency-Key": "k-1"}, content=b"abc")
    assert first.status_code == 200
    assert second.json() == first.json()


def test_idempotency_http_conflict_is_422_problem_json() -> None:
    cache = RedisCache(cast(Any, _Redis()), PoolConfig(name="cache", max_size=20))
    with TestClient(_app_with_post(cache)) as client:
        response = client.post("/reused")
    assert response.status_code == 422
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["status"] == 422


def test_idempotency_http_in_progress_is_409_problem_json() -> None:
    cache = RedisCache(cast(Any, _Redis()), PoolConfig(name="cache", max_size=20))
    with TestClient(_app_with_post(cache)) as client:
        response = client.post("/busy")
    assert response.status_code == 409
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["status"] == 409
