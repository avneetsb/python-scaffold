"""Service configuration: environment first, typed via scaffold_service.settings.

No IO happens at import time; :func:`load_settings` only reads the process
environment. The OpenBao secret overlay is a separate, explicit startup step.
"""

from __future__ import annotations

from dataclasses import dataclass, field, replace

from scaffold_service.settings import (
    env_bool,
    env_field,
    env_int,
    env_settings,
    env_str,
    load_declared,
)


@env_settings
@dataclass(frozen=True, slots=True)
class Settings:
    """Resolved service settings. Every pool size is explicit (rule 4)."""

    postgres_user: str = field(default="scaffold", metadata=env_field(env_str("POSTGRES_USER")))
    postgres_password: str = field(
        default="change-me", metadata=env_field(env_str("POSTGRES_PASSWORD"))
    )
    postgres_host: str = field(default="localhost", metadata=env_field(env_str("POSTGRES_HOST")))
    postgres_port: str = field(default="5432", metadata=env_field(env_str("POSTGRES_PORT")))
    postgres_db: str = field(default="scaffold", metadata=env_field(env_str("POSTGRES_DB")))
    # Derived by load_settings from the five variables above; kept as a field so
    # existing constructors and callers keep working unchanged.
    postgres_dsn: str = "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"
    redis_url: str = field(
        default="redis://localhost:6379/0", metadata=env_field(env_str("REDIS_URL"))
    )
    nats_url: str = field(default="", metadata=env_field(env_str("NATS_URL")))
    nats_stream: str = field(default="events", metadata=env_field(env_str("NATS_STREAM")))
    loki_url: str = field(default="", metadata=env_field(env_str("LOKI_URL")))
    log_level: str = field(default="INFO", metadata=env_field(env_str("LOG_LEVEL")))
    openbao_addr: str = field(default="", metadata=env_field(env_str("OPENBAO_ADDR")))
    openbao_mount: str = field(default="secret", metadata=env_field(env_str("OPENBAO_MOUNT")))
    db_pool_size: int = field(default=10, metadata=env_field(env_int("DATABASE_POOL_SIZE")))
    cache_pool_size: int = field(default=20, metadata=env_field(env_int("REDIS_POOL_SIZE")))
    http_pool_size: int = field(default=20, metadata=env_field(env_int("HTTP_POOL_SIZE")))
    consumer_workers: int = field(default=4, metadata=env_field(env_int("QUEUE_CONSUMER_WORKERS")))
    # The API process does not consume events by default; the example-worker
    # service owns the consumer loop. Set RUN_CONSUMER_IN_API=1 to opt back in.
    run_consumer_in_api: bool = field(
        default=False, metadata=env_field(env_bool("RUN_CONSUMER_IN_API"))
    )
    # Postgres schema this service owns; migrations build tables here (scaffold-ogp.3.2.4).
    db_schema: str = field(default="example_service", metadata=env_field(env_str("SERVICE_SCHEMA")))


def load_settings() -> Settings:
    """Build settings from the documented environment surface (.env.example)."""
    settings = load_declared(Settings)
    dsn = (
        f"postgresql+asyncpg://{settings.postgres_user}:{settings.postgres_password}"
        f"@{settings.postgres_host}:{settings.postgres_port}/{settings.postgres_db}"
    )
    resolved: Settings = replace(settings, postgres_dsn=dsn)
    return resolved
