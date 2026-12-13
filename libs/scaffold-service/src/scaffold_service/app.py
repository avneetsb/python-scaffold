"""One factory for scaffold services: health, metrics, errors, lifespan.

Readiness is pluggable: each named check is an async callable returning truthy
when healthy. A failing check returns 503 and names itself in the body, so an
orchestrator can see which dependency is unready without reading logs.
"""

from __future__ import annotations

import logging
import os
from collections.abc import AsyncIterator, Awaitable, Callable, Mapping, Sequence
from contextlib import asynccontextmanager
from http import HTTPStatus
from typing import Any

from fastapi import APIRouter, Depends, FastAPI, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from scaffold_core import ScaffoldError
from starlette.exceptions import HTTPException as StarletteHTTPException

from scaffold_service.correlation import CORRELATION_SCOPE_KEY, CorrelationMiddleware
from scaffold_service.metrics import METRICS_PATH, MetricsMiddleware, metrics_response
from scaffold_service.problems import problem_response

logger = logging.getLogger("scaffold_service.app")


def _phrase(status_code: int) -> str:
    """Reason phrase for an HTTP status code, or a generic label for unknown codes."""
    try:
        return HTTPStatus(status_code).phrase
    except ValueError:
        return "Error"


Hook = Callable[[], Awaitable[None]]
Check = Callable[[], Awaitable[object]]


def create_service_app(
    *,
    title: str,
    version: str,
    description: str,
    on_startup: Sequence[Hook] = (),
    on_shutdown: Sequence[Hook] = (),
    readiness_checks: Mapping[str, Check] | None = None,
    routers: Sequence[APIRouter] = (),
    auth: Callable[..., Any] | None = None,
) -> FastAPI:
    """Build a FastAPI app with the standard platform endpoints and error handling."""
    checks = dict(readiness_checks or {})

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        for hook in on_startup:
            await hook()
        try:
            yield
        finally:
            for hook in on_shutdown:
                await hook()

    app = FastAPI(title=title, version=version, description=description, lifespan=lifespan)
    app.add_middleware(MetricsMiddleware)
    app.add_middleware(CorrelationMiddleware)
    origins = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]
    if origins:
        # Browser access is restricted to the configured allowlist; unset means no CORS headers.
        app.add_middleware(
            CORSMiddleware,
            allow_origins=origins,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
            allow_headers=["Content-Type", "Authorization", "X-Correlation-ID"],
        )

    @app.middleware("http")
    async def security_headers(request: Request, call_next: Any) -> Any:
        response = await call_next(request)
        response.headers.setdefault(
            "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
        )
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        return response

    @app.exception_handler(ScaffoldError)
    async def scaffold_error_handler(request: Request, exc: ScaffoldError) -> JSONResponse:
        logger.exception("scaffold error on %s %s", request.method, request.url.path)
        return problem_response(
            status=exc.http_status,
            title=_phrase(exc.http_status),
            detail="a platform error occurred",
            instance=request.url.path,
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_error_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
        return problem_response(
            status=exc.status_code,
            title=_phrase(exc.status_code),
            detail=str(exc.detail),
            instance=request.url.path,
            headers=dict(exc.headers) if exc.headers else None,
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return problem_response(
            status=422,
            title=_phrase(422),
            detail="request validation failed",
            instance=request.url.path,
            extensions={"errors": jsonable_encoder(exc.errors())},
        )

    @app.exception_handler(Exception)
    async def unhandled_error_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("unhandled error on %s %s", request.method, request.url.path)
        return problem_response(
            status=500,
            title=_phrase(500),
            detail="unexpected server error",
            instance=request.url.path,
            correlation_id=request.scope.get(CORRELATION_SCOPE_KEY),
        )

    @app.get("/health/live")
    async def live() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/health/ready")
    async def ready() -> JSONResponse:
        results: dict[str, str] = {}
        for name, check in checks.items():
            try:
                healthy = await check()
                results[name] = "ok" if healthy else "unhealthy"
            except Exception as exc:
                results[name] = f"error: {type(exc).__name__}"
        all_ok = all(value == "ok" for value in results.values())
        body: dict[str, Any] = {"status": "ok" if all_ok else "unready", "checks": results}
        code = status.HTTP_200_OK if all_ok else status.HTTP_503_SERVICE_UNAVAILABLE
        return JSONResponse(status_code=code, content=body)

    # Domain routers take the optional auth dependency; health and metrics are never protected here.
    dependencies = [Depends(auth)] if auth is not None else []
    for router in routers:
        app.include_router(router, dependencies=dependencies)
    # Registered after the domain routers: the bare scrape path is served here.
    app.add_api_route(METRICS_PATH, metrics_response, include_in_schema=False)
    return app
