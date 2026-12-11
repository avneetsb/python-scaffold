"""Correlation id: one id follows a request across services (scaffold-ogp.5.1.1).

The middleware accepts a well-formed ``X-Correlation-ID`` from the caller or generates one,
exposes it to handlers through a contextvar, and echoes it on the response.
"""

from __future__ import annotations

import re

import httpx
from fastapi import FastAPI
from scaffold_core.correlation import current_correlation_id
from scaffold_service.correlation import CorrelationMiddleware

HEX32 = re.compile(r"^[0-9a-f]{32}$")


def _app() -> FastAPI:
    app = FastAPI()
    app.add_middleware(CorrelationMiddleware)

    @app.get("/whoami")
    async def whoami() -> dict[str, str | None]:
        return {"correlation_id": current_correlation_id()}

    return app


async def _get(app: FastAPI, headers: dict[str, str] | None = None) -> httpx.Response:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        return await client.get("/whoami", headers=headers or {})


async def test_correlation_accepts_an_incoming_id_and_echoes_it() -> None:
    response = await _get(_app(), {"X-Correlation-ID": "req-abc-123"})
    assert response.headers["x-correlation-id"] == "req-abc-123"
    assert response.json()["correlation_id"] == "req-abc-123"


async def test_correlation_generates_an_id_when_none_is_sent() -> None:
    response = await _get(_app())
    generated = response.headers["x-correlation-id"]
    assert HEX32.match(generated)
    assert response.json()["correlation_id"] == generated


async def test_correlation_replaces_a_malformed_incoming_id() -> None:
    response = await _get(_app(), {"X-Correlation-ID": "bad id with spaces"})
    assert response.headers["x-correlation-id"] != "bad id with spaces"
    assert HEX32.match(response.headers["x-correlation-id"])


async def test_correlation_context_is_cleared_after_the_request() -> None:
    await _get(_app(), {"X-Correlation-ID": "req-abc-123"})
    assert current_correlation_id() is None
