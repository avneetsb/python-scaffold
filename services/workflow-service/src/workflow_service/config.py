"""workflow-service settings: environment first, typed via scaffold_service.settings."""

from __future__ import annotations

from dataclasses import dataclass

from scaffold_service.settings import env_str
from scaffold_service.settings import load_settings as _load_env


@dataclass(frozen=True, slots=True)
class Settings:
    log_level: str = "INFO"
    db_schema: str = "workflow_service"


@dataclass(frozen=True, slots=True)
class _Env:
    log_level: str
    db_schema: str


_SPEC = {
    "log_level": env_str("LOG_LEVEL", default="INFO"),
    "db_schema": env_str("SERVICE_SCHEMA", default="workflow_service"),
}


def load_settings() -> Settings:
    raw = _load_env(_Env, _SPEC)
    return Settings(log_level=raw.log_level, db_schema=raw.db_schema)
