"""Application factory: uvicorn --factory link_summarizer.main:create_app."""

from __future__ import annotations

from fastapi import FastAPI
from scaffold_service.app import create_service_app
from scaffold_service.logging import configure_logging, start_log_shipping

from link_summarizer import api
from link_summarizer.config import load_settings


def create_app() -> FastAPI:
    settings = load_settings()
    configure_logging(level=settings.log_level, service="link-summarizer")

    async def _start() -> None:
        await start_log_shipping()

    return create_service_app(
        title="link-summarizer",
        version="0.1.0",
        description="link-summarizer: a scaffold microservice.",
        on_startup=[_start],
        routers=[api.router],
    )
