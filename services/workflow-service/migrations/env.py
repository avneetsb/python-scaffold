"""Alembic environment for workflow-service: its own Postgres schema and version table."""

from __future__ import annotations

import asyncio
import os
import re

from alembic import context
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.schema import CreateSchema

config = context.config
target_metadata = None
SERVICE_SCHEMA = os.environ.get("SERVICE_SCHEMA", "workflow_service")
# A schema name cannot be a bound parameter in DDL, so it is interpolated. It must
# therefore be a plain identifier; anything else fails loudly here, before any SQL is built.
if not re.fullmatch(r"[a-z_][a-z0-9_]{0,62}", SERVICE_SCHEMA):
    raise ValueError(f"SERVICE_SCHEMA is not a valid identifier: {SERVICE_SCHEMA!r}")


def _database_url() -> str:
    return os.environ.get(
        "DATABASE_URL", "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"
    )


def do_run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        version_table_schema=SERVICE_SCHEMA,
        include_schemas=True,
    )
    with context.begin_transaction():
        context.run_migrations()


async def run_migrations_online() -> None:
    engine = create_async_engine(_database_url())
    async with engine.begin() as connection:
        # CreateSchema quotes the identifier itself; no SQL text is built by string interpolation.
        await connection.execute(CreateSchema(SERVICE_SCHEMA, if_not_exists=True))
        await connection.run_sync(do_run_migrations)
    await engine.dispose()


asyncio.run(run_migrations_online())
