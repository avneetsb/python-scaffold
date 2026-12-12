"""Application factory: uvicorn --factory workflow_service.main:create_app.

The run API is mounted here (scaffold-ogp.5.3.7). The engine, store, fanout and router are built
without connecting; the lifespan creates the schema and attaches the NATS connection, so importing
the app or reading its OpenAPI needs no broker or database to be reachable.
"""

from __future__ import annotations

import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from scaffold_agent.fanout import RunFanout
from scaffold_service.app import create_service_app
from scaffold_service.logging import configure_logging, start_log_shipping
from sqlalchemy.ext.asyncio import create_async_engine

from workflow_service import api
from workflow_service.api_runs import build_runs_router
from workflow_service.config import load_settings
from workflow_service.nats_bus import NatsCoreBus
from workflow_service.store_sql import SqlRunStore, create_schema
from workflow_service.worker import registry


def create_app() -> FastAPI:
    settings = load_settings()
    configure_logging(level=settings.log_level, service="workflow-service")

    database_url = os.environ.get("DATABASE_URL", "sqlite+aiosqlite:///./workflow-service.db")
    engine = create_async_engine(database_url)
    store = SqlRunStore(engine)
    bus = NatsCoreBus()
    fanout = RunFanout(store, bus)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        await start_log_shipping()
        await create_schema(engine)
        nats_url = os.environ.get("NATS_URL")
        nc = None
        if nats_url:
            from nats import connect

            nc = await connect(nats_url)
            bus.attach(nc)
        try:
            yield
        finally:
            bus.detach()
            if nc is not None:
                await nc.close()
            await engine.dispose()

    app = create_service_app(
        title="workflow-service",
        version="0.1.0",
        description="workflow-service: a scaffold microservice.",
        routers=[api.router, build_runs_router(store, fanout, registry())],
    )
    app.router.lifespan_context = lifespan
    return app
