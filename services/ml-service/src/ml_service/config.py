"""Service configuration: environment first, typed via scaffold_service.settings."""

from __future__ import annotations

from dataclasses import dataclass, field

from scaffold_service.settings import (
    env_field,
    env_float,
    env_int,
    env_settings,
    env_str,
    load_declared,
)


@env_settings
@dataclass(frozen=True, slots=True)
class Settings:
    """Resolved service settings; every knob is explicit."""

    mlflow_uri: str = field(
        default="http://localhost:5001", metadata=env_field(env_str("MLFLOW_TRACKING_URI"))
    )
    experiment: str = field(default="ml-service-demo", metadata=env_field(env_str("ML_EXPERIMENT")))
    model_name: str = field(
        default="scaffold-demo-model", metadata=env_field(env_str("ML_MODEL_NAME"))
    )
    epochs: int = field(default=50, metadata=env_field(env_int("ML_EPOCHS")))
    learning_rate: float = field(default=0.01, metadata=env_field(env_float("ML_LEARNING_RATE")))
    seed: int = field(default=7, metadata=env_field(env_int("ML_SEED")))
    # Seconds the latest registered model is served from memory before the
    # registry is consulted again. /train invalidates the cache immediately.
    model_ttl_s: float = field(default=30.0, metadata=env_field(env_float("ML_MODEL_TTL_S")))


def load_settings() -> Settings:
    """Build settings from the documented environment surface."""
    settings: Settings = load_declared(Settings)
    return settings
