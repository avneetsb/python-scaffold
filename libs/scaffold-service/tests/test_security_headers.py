"""Security headers ride a pure ASGI middleware on every response, SSE included (scaffold-7xi.3.10).

The old ``@app.middleware('http')`` hook buffered streaming bodies; the send-wrapper form in
security_headers.py must not. These tests pin both headers on JSON, streamed SSE and 404
responses through the real ``create_service_app`` stack.
"""

from collections.abc import AsyncIterator

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app


def _router() -> APIRouter:
    router = APIRouter()

    @router.get("/sse")
    async def sse() -> StreamingResponse:
        async def gen() -> AsyncIterator[bytes]:
            yield b"data: hello\n\n"
            yield b"data: bye\n\n"

        return StreamingResponse(gen(), media_type="text/event-stream")

    @router.get("/json")
    async def json_route() -> dict[str, str]:
        return {"ok": "yes"}

    return router


def _client() -> TestClient:
    app = create_service_app(title="svc", version="0.1.0", description="test", routers=[_router()])
    return TestClient(app)


def test_json_response_carries_both_security_headers() -> None:
    resp = _client().get("/json")
    assert resp.status_code == 200
    assert resp.headers["Strict-Transport-Security"] == "max-age=31536000; includeSubDomains"
    assert resp.headers["X-Content-Type-Options"] == "nosniff"


def test_sse_response_carries_both_security_headers() -> None:
    with _client().stream("GET", "/sse") as resp:
        body = b"".join(resp.iter_bytes())
    assert resp.status_code == 200
    assert resp.headers["Strict-Transport-Security"] == "max-age=31536000; includeSubDomains"
    assert resp.headers["X-Content-Type-Options"] == "nosniff"
    assert body == b"data: hello\n\ndata: bye\n\n"


def test_missing_route_still_carries_the_headers() -> None:
    resp = _client().get("/nope")
    assert resp.status_code == 404
    assert resp.headers["Strict-Transport-Security"] == "max-age=31536000; includeSubDomains"
    assert resp.headers["X-Content-Type-Options"] == "nosniff"
