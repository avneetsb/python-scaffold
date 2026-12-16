"""workflow-service settings: environment first, typed via scaffold_service.settings."""

from __future__ import annotations

from dataclasses import dataclass, field

from scaffold_service.settings import (
    env_field,
    env_settings,
    env_str,
    load_declared,
)


@env_settings
@dataclass(frozen=True, slots=True)
class Settings:
    log_level: str = field(default="INFO", metadata=env_field(env_str("LOG_LEVEL")))
    db_schema: str = field(
        default="workflow_service", metadata=env_field(env_str("SERVICE_SCHEMA"))
    )


def load_settings() -> Settings:
    """Build settings from the process environment."""
    settings: Settings = load_declared(Settings)
    return settings
