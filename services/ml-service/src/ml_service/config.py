"""Service configuration: environment first. No IO at import time."""

from __future__ import annotations

import os
from dataclasses import dataclass


def _env(name: str, default: str) -> str:
    value = os.environ.get(name)
    return default if value is None or value == "" else value


@dataclass(frozen=True, slots=True)
class Settings:
    """Resolved service settings; every knob is explicit."""

    mlflow_uri: str = "http://localhost:5001"
    experiment: str = "ml-service-demo"
    model_name: str = "scaffold-demo-model"
    epochs: int = 50
    learning_rate: float = 0.01
    seed: int = 7
    # Seconds the latest registered model is served from memory before the
    # registry is consulted again. /train invalidates the cache immediately.
    model_ttl_s: float = 30.0


def load_settings() -> Settings:
    """Build settings from the documented environment surface."""
    return Settings(
        mlflow_uri=_env("MLFLOW_TRACKING_URI", "http://localhost:5001"),
        experiment=_env("ML_EXPERIMENT", "ml-service-demo"),
        model_name=_env("ML_MODEL_NAME", "scaffold-demo-model"),
        epochs=int(_env("ML_EPOCHS", "50")),
        learning_rate=float(_env("ML_LEARNING_RATE", "0.01")),
        seed=int(_env("ML_SEED", "7")),
        model_ttl_s=float(_env("ML_MODEL_TTL_S", "30")),
    )
