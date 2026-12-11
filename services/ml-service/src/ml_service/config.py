"""Service configuration: environment first, typed via scaffold_service.settings."""

from __future__ import annotations

from dataclasses import dataclass

from scaffold_service.settings import env_float, env_int, env_str
from scaffold_service.settings import load_settings as _load_env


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


@dataclass(frozen=True, slots=True)
class _Env:
    """Raw environment values; one field per variable in _SPEC."""

    mlflow_uri: str
    experiment: str
    model_name: str
    epochs: int
    learning_rate: float
    seed: int
    model_ttl_s: float


_SPEC = {
    "mlflow_uri": env_str("MLFLOW_TRACKING_URI", default="http://localhost:5001"),
    "experiment": env_str("ML_EXPERIMENT", default="ml-service-demo"),
    "model_name": env_str("ML_MODEL_NAME", default="scaffold-demo-model"),
    "epochs": env_int("ML_EPOCHS", default=50),
    "learning_rate": env_float("ML_LEARNING_RATE", default=0.01),
    "seed": env_int("ML_SEED", default=7),
    "model_ttl_s": env_float("ML_MODEL_TTL_S", default=30.0),
}


def load_settings() -> Settings:
    """Build settings from the documented environment surface."""
    raw = _load_env(_Env, _SPEC)
    return Settings(
        mlflow_uri=raw.mlflow_uri,
        experiment=raw.experiment,
        model_name=raw.model_name,
        epochs=raw.epochs,
        learning_rate=raw.learning_rate,
        seed=raw.seed,
        model_ttl_s=raw.model_ttl_s,
    )
