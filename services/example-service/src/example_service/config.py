"""Service configuration: environment first, OpenBao secrets applied at startup.

No IO happens at import time; :func:`load_settings` only reads the process
environment. OpenBao secret overlay is a separate, explicit startup step.
"""

from __future__ import annotations

import os
from dataclasses import dataclass


def _env(name: str, default: str) -> str:
    """Read one environment variable with a default."""
    value = os.environ.get(name)
    return default if value is None or value == "" else value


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


def load_settings() -> Settings:
    """Build settings from the documented environment surface (.env.example)."""
    user = _env("POSTGRES_USER", "scaffold")
    password = _env("POSTGRES_PASSWORD", "change-me")
    host = _env("POSTGRES_HOST", "localhost")
    port = _env("POSTGRES_PORT", "5432")
    database = _env("POSTGRES_DB", "scaffold")
    dsn = f"postgresql+asyncpg://{user}:{password}@{host}:{port}/{database}"
    return Settings(
        postgres_dsn=dsn,
        redis_url=_env("REDIS_URL", "redis://localhost:6379/0"),
        nats_url=_env("NATS_URL", ""),
        nats_stream=_env("NATS_STREAM", "events"),
        loki_url=_env("LOKI_URL", ""),
        log_level=_env("LOG_LEVEL", "INFO"),
        openbao_addr=_env("OPENBAO_ADDR", ""),
        openbao_mount=_env("OPENBAO_MOUNT", "secret"),
        db_pool_size=int(_env("DATABASE_POOL_SIZE", "10")),
        cache_pool_size=int(_env("REDIS_POOL_SIZE", "20")),
        http_pool_size=int(_env("HTTP_POOL_SIZE", "20")),
        consumer_workers=int(_env("QUEUE_CONSUMER_WORKERS", "4")),
        run_consumer_in_api=_env("RUN_CONSUMER_IN_API", "0") == "1",
    )
