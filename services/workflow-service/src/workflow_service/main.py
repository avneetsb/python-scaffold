"""Application factory for workflow-service: `uvicorn --factory workflow_service.main:create_app`."""

from __future__ import annotations

from fastapi import FastAPI
from scaffold_service.app import create_service_app
from scaffold_service.logging import configure_logging, start_log_shipping

from workflow_service import api
from workflow_service.config import load_settings


def create_app() -> FastAPI:
    settings = load_settings()
    configure_logging(level=settings.log_level, service="workflow-service")

    async def _start() -> None:
        await start_log_shipping()

    return create_service_app(
        title="workflow-service",
        version="0.1.0",
        description="workflow-service: a scaffold microservice.",
        on_startup=[_start],
        routers=[api.router],
    )
