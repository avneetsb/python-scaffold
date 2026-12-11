"""Application factory: wires config, pooled resources, logging, and routers.

Run with: ``uvicorn --factory example_service.main:create_app`` — the factory
builds pooled resources at startup, so importing this module performs no IO.
"""

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from scaffold_service.logging import configure_logging, start_log_shipping

from example_service import api, errors
from example_service.config import load_settings
from example_service.deps import AppState, build_state
from example_service.metrics import METRICS_PATH, MetricsMiddleware, metrics_response


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    state: AppState = app.state.app_state
    await start_log_shipping()
    await state.startup()
    try:
        yield
    finally:
        await state.shutdown()


def create_app(state: AppState | None = None) -> FastAPI:
    """Build the app. Pass a prebuilt state in tests; None builds from the environment."""
    if state is None:
        settings = load_settings()
        configure_logging(
            level=settings.log_level,
            service="example-service",
            loki_url=settings.loki_url,
        )
        state = build_state(settings)
    app = FastAPI(
        title="example-service",
        version="0.1.0",
        description="Boilerplate microservice proving the full scaffold pattern stack.",
        lifespan=lifespan,
    )
    app.state.app_state = state
    app.add_middleware(MetricsMiddleware)
    errors.register_error_handlers(app)
    app.include_router(api.health_router)
    app.include_router(api.items_router)
    app.include_router(api.events_router)
    app.include_router(api.metrics_router)
    # Registered after the domain routers: exact-path matching keeps the
    # business API's /metrics/samples routes while this serves the scrape.
    app.add_api_route(METRICS_PATH, metrics_response, include_in_schema=False)
    return app
