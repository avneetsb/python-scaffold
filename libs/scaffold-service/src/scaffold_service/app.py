"""One factory for scaffold services: health, metrics, errors, lifespan.

Readiness is pluggable: each named check is an async callable returning truthy
when healthy. A failing check returns 503 and names itself in the body, so an
orchestrator can see which dependency is unready without reading logs.
"""

from __future__ import annotations

import asyncio
import logging
import os
from collections.abc import AsyncIterator, Awaitable, Callable, Mapping, Sequence
from contextlib import asynccontextmanager
from dataclasses import dataclass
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
from scaffold_service.idempotency import IdempotencyConflictError, IdempotencyInProgressError
from scaffold_service.metrics import METRICS_PATH, MetricsMiddleware, metrics_response
from scaffold_service.openapi_problems import install_problem_openapi
from scaffold_service.problems import problem_response
from scaffold_service.resources import ServiceResources
from scaffold_service.settings import env_float, load_settings

logger = logging.getLogger("scaffold_service.app")


def _phrase(status_code: int) -> str:
    """Reason phrase for an HTTP status code, or a generic label for unknown codes."""
    try:
        return HTTPStatus(status_code).phrase
    except ValueError:
        return "Error"


@dataclass(frozen=True, slots=True)
class _ReadinessEnv:
    check_timeout_s: float


_READINESS_SPEC = {"check_timeout_s": env_float("READINESS_CHECK_TIMEOUT_S", default=2.0)}


def _readiness_timeout() -> float:
    """Per-check readiness budget in seconds, from READINESS_CHECK_TIMEOUT_S (default 2.0)."""
    timeout: float = load_settings(_ReadinessEnv, _READINESS_SPEC).check_timeout_s
    return timeout


async def _run_check(check: Check, budget_s: float) -> str:
    """Run one readiness check under its own budget; a hung or failing check names itself."""
    try:
        async with asyncio.timeout(budget_s):
            healthy = await check()
    except TimeoutError:
        return "timeout"
    except Exception as exc:
        return f"error: {type(exc).__name__}"
    return "ok" if healthy else "unhealthy"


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
    resources: ServiceResources | None = None,
) -> FastAPI:
    """Build a FastAPI app with the standard platform endpoints and error handling."""
    checks = dict(readiness_checks or {})
    if resources is not None:
        checks.update(resources.readiness_checks())
    check_timeout = _readiness_timeout()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        if resources is not None:
            await resources.startup()
        for hook in on_startup:
            await hook()
        try:
            yield
        finally:
            # Readiness reports 503 while draining so the load balancer stops routing new traffic
            # before the shutdown hooks close connections.
            app.state.draining = True
            for hook in on_shutdown:
                await hook()
            if resources is not None:
                await resources.shutdown()

    app = FastAPI(title=title, version=version, description=description, lifespan=lifespan)
    app.state.resources = resources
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
        route = getattr(request.scope.get("route"), "path", request.url.path)
        logger.exception(
            "scaffold error on %s %s",
            request.method,
            request.url.path,
            extra={"status": exc.http_status, "route": route, "problem_type": "about:blank"},
        )
        return problem_response(
            status=exc.http_status,
            title=_phrase(exc.http_status),
            detail="a platform error occurred",
            instance=request.url.path,
        )

    @app.exception_handler(IdempotencyConflictError)
    async def idempotency_conflict_handler(
        request: Request, exc: IdempotencyConflictError
    ) -> JSONResponse:
        return problem_response(
            status=422,
            title=_phrase(422),
            detail="Idempotency-Key was reused with a different request body",
            instance=request.url.path,
        )

    @app.exception_handler(IdempotencyInProgressError)
    async def idempotency_in_progress_handler(
        request: Request, exc: IdempotencyInProgressError
    ) -> JSONResponse:
        return problem_response(
            status=409,
            title=_phrase(409),
            detail="a request with this Idempotency-Key is still in progress",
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
        route = getattr(request.scope.get("route"), "path", request.url.path)
        logger.exception(
            "unhandled error on %s %s",
            request.method,
            request.url.path,
            extra={"status": 500, "route": route, "problem_type": "about:blank"},
        )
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
        if getattr(app.state, "draining", False):
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content={"status": "draining"}
            )
        # Checks run concurrently, each under its own budget, so one hung dependency cannot stall
        # readiness for the others or for the orchestrator's probe.
        names = list(checks)
        outcomes = await asyncio.gather(
            *(_run_check(checks[name], check_timeout) for name in names)
        )
        results = dict(zip(names, outcomes, strict=True))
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
    install_problem_openapi(app)
    return app
