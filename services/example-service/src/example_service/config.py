"""Service configuration: environment first, typed via scaffold_service.settings.

No IO happens at import time; :func:`load_settings` only reads the process
environment. The OpenBao secret overlay is a separate, explicit startup step.
"""

from __future__ import annotations

from dataclasses import dataclass

from scaffold_service.settings import env_bool, env_int, env_str
from scaffold_service.settings import load_settings as _load_env


@dataclass(frozen=True, slots=True)
class Settings:
    """Resolved service settings. Every pool size is explicit (rule 4)."""

    postgres_dsn: str = "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"
    redis_url: str = "redis://localhost:6379/0"
    nats_url: str = ""
    nats_stream: str = "events"
    loki_url: str = ""
    log_level: str = "INFO"
    openbao_addr: str = ""
    openbao_mount: str = "secret"
    db_pool_size: int = 10
    cache_pool_size: int = 20
    http_pool_size: int = 20
    consumer_workers: int = 4
    # The API process does not consume events by default; the example-worker
    # service owns the consumer loop. Set RUN_CONSUMER_IN_API=1 to opt back in.
    run_consumer_in_api: bool = False
    # Postgres schema this service owns; migrations build tables here (scaffold-ogp.3.2.4).
    db_schema: str = "example_service"


@dataclass(frozen=True, slots=True)
class _Env:
    """Raw environment values; one field per variable in _SPEC."""

    postgres_user: str
    postgres_password: str
    postgres_host: str
    postgres_port: str
    postgres_db: str
    redis_url: str
    nats_url: str
    nats_stream: str
    loki_url: str
    log_level: str
    openbao_addr: str
    openbao_mount: str
    db_pool_size: int
    cache_pool_size: int
    http_pool_size: int
    consumer_workers: int
    run_consumer_in_api: bool
    db_schema: str


_SPEC = {
    "postgres_user": env_str("POSTGRES_USER", default="scaffold"),
    "postgres_password": env_str("POSTGRES_PASSWORD", default="change-me"),
    "postgres_host": env_str("POSTGRES_HOST", default="localhost"),
    "postgres_port": env_str("POSTGRES_PORT", default="5432"),
    "postgres_db": env_str("POSTGRES_DB", default="scaffold"),
    "redis_url": env_str("REDIS_URL", default="redis://localhost:6379/0"),
    "nats_url": env_str("NATS_URL", default=""),
    "nats_stream": env_str("NATS_STREAM", default="events"),
    "loki_url": env_str("LOKI_URL", default=""),
    "log_level": env_str("LOG_LEVEL", default="INFO"),
    "openbao_addr": env_str("OPENBAO_ADDR", default=""),
    "openbao_mount": env_str("OPENBAO_MOUNT", default="secret"),
    "db_pool_size": env_int("DATABASE_POOL_SIZE", default=10),
    "cache_pool_size": env_int("REDIS_POOL_SIZE", default=20),
    "http_pool_size": env_int("HTTP_POOL_SIZE", default=20),
    "consumer_workers": env_int("QUEUE_CONSUMER_WORKERS", default=4),
    "run_consumer_in_api": env_bool("RUN_CONSUMER_IN_API", default=False),
    "db_schema": env_str("SERVICE_SCHEMA", default="example_service"),
}


def load_settings() -> Settings:
    """Build settings from the documented environment surface (.env.example)."""
    raw = _load_env(_Env, _SPEC)
    dsn = (
        f"postgresql+asyncpg://{raw.postgres_user}:{raw.postgres_password}"
        f"@{raw.postgres_host}:{raw.postgres_port}/{raw.postgres_db}"
    )
    return Settings(
        postgres_dsn=dsn,
        redis_url=raw.redis_url,
        nats_url=raw.nats_url,
        nats_stream=raw.nats_stream,
        loki_url=raw.loki_url,
        log_level=raw.log_level,
        openbao_addr=raw.openbao_addr,
        openbao_mount=raw.openbao_mount,
        db_pool_size=raw.db_pool_size,
        cache_pool_size=raw.cache_pool_size,
        http_pool_size=raw.http_pool_size,
        consumer_workers=raw.consumer_workers,
        run_consumer_in_api=raw.run_consumer_in_api,
        db_schema=raw.db_schema,
    )
