"""Alembic environment: async engine, URL from the environment, model metadata.

Each service owns one Postgres schema (SERVICE_SCHEMA, default ``example_service``).
The alembic version table lives inside that schema, so services sharing one database
never collide on migration state (scaffold-ogp.3.2.4).
"""

from __future__ import annotations

import asyncio
import os
import re
from logging.config import fileConfig

from alembic import context
from example_service.models import Base
from sqlalchemy import text
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.schema import CreateSchema

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

_IDENTIFIER = re.compile(r"^[a-z_][a-z0-9_]{0,62}$")


def _service_schema() -> str:
    schema = os.environ.get("SERVICE_SCHEMA", "example_service")
    if not _IDENTIFIER.fullmatch(schema):
        raise ValueError(f"SERVICE_SCHEMA must be a lowercase identifier, got {schema!r}")
    return schema


SERVICE_SCHEMA = _service_schema()


def _env(name: str, default: str) -> str:
    value = os.environ.get(name)
    return default if value is None or value == "" else value


def _database_url() -> str:
    explicit = os.environ.get("DATABASE_URL")
    if explicit:
        return explicit
    user = _env("POSTGRES_USER", "scaffold")
    password = _env("POSTGRES_PASSWORD", "change-me")
    host = _env("POSTGRES_HOST", "localhost")
    port = _env("POSTGRES_PORT", "5432")
    database = _env("POSTGRES_DB", "scaffold")
    return f"postgresql+asyncpg://{user}:{password}@{host}:{port}/{database}"


def run_migrations_offline() -> None:
    context.configure(
        url=_database_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        version_table_schema=SERVICE_SCHEMA,
        include_schemas=True,
    )
    with context.begin_transaction():
        context.run_migrations()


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
    try:
        async with engine.begin() as connection:
            await connection.execute(CreateSchema(SERVICE_SCHEMA, if_not_exists=True))
            await connection.execute(
                text("SELECT set_config('search_path', :path, false)"),
                # public stays on the path: the TimescaleDB functions live there.
                {"path": f"{SERVICE_SCHEMA}, public"},
            )
            await connection.run_sync(do_run_migrations)
    finally:
        await engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    asyncio.run(run_migrations_online())
