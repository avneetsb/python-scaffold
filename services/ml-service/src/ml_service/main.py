"""Application factory for ml-service: train/predict endpoints over MLflow.

Run with: ``uvicorn --factory ml_service.main:create_app`` — importing this
module performs no IO; the factory wires settings and the MLflow backend.

Blocking MLflow and training calls run in worker threads (``asyncio.to_thread``)
so the event loop keeps serving ``/health`` and ``/predict`` while ``/train``
is in flight. The latest registered model is cached in memory for
``settings.model_ttl_s`` seconds; ``/train`` invalidates the cache.
"""

from __future__ import annotations

import asyncio
import time
from typing import Any

from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field

from ml_service.config import Settings, load_settings
from ml_service.inference import LinearModel
from ml_service.mlflow_ops import MlflowOps, RealMlflowOps
from ml_service.train import generate_synthetic_data, train_linear


class TrainRequest(BaseModel):
    n_samples: int = Field(default=200, ge=10, le=10_000)
    epochs: int | None = Field(default=None, ge=1, le=1000)


class PredictRequest(BaseModel):
    x: float


def create_app(*, settings: Settings | None = None, ops: MlflowOps | None = None) -> FastAPI:
    """Build the app. Pass fakes in tests; None builds the real MLflow backend."""
    settings = settings or load_settings()
    if ops is None:
        ops = RealMlflowOps(
            tracking_uri=settings.mlflow_uri,
            experiment=settings.experiment,
            model_name=settings.model_name,
        )
    app = FastAPI(
        title="ml-service",
        version="0.1.0",
        description="Training + inference skeleton with MLflow tracking and registry.",
    )
    app.state.settings = settings
    app.state.ops = ops

    # Latest-model cache. Only touched from the event loop thread, so no lock is
    # needed; the registry read itself runs in a worker thread.
    cache: dict[str, Any] = {"model": None, "expires": 0.0}

    def invalidate_model_cache() -> None:
        cache["model"] = None
        cache["expires"] = 0.0

    async def latest_model() -> dict[str, Any] | None:
        """Return the latest registered model, consulting the registry at most once per TTL."""
        now = time.monotonic()
        if cache["expires"] > now:
            model: dict[str, Any] | None = cache["model"]
            return model
        data = await asyncio.to_thread(ops.load_latest)
        cache["model"] = data
        cache["expires"] = now + settings.model_ttl_s
        return data

    @app.get("/health")
    async def health() -> dict[str, Any]:
        """Liveness + whether a model is registered. Never raises."""
        try:
            latest = await latest_model()
            return {"status": "ok", "model_registered": latest is not None}
        except Exception:
            return {"status": "degraded", "model_registered": False}

    @app.post("/train", status_code=status.HTTP_201_CREATED)
    async def train(body: TrainRequest) -> dict[str, Any]:
        """Train on synthetic data, log the run, register the model version."""
        points = generate_synthetic_data(body.n_samples, seed=settings.seed)
        epochs = body.epochs if body.epochs is not None else settings.epochs
        result = await asyncio.to_thread(
            train_linear, points, epochs=epochs, learning_rate=settings.learning_rate
        )
        model = {"slope": result.slope, "intercept": result.intercept}
        params = {
            "n_samples": result.n_samples,
            "epochs": epochs,
            "learning_rate": settings.learning_rate,
            "seed": settings.seed,
        }
        try:
            record = await asyncio.to_thread(ops.log_run, params, result.losses, model)
        except Exception as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                f"MLflow unavailable: {exc}",
            ) from exc
        # A new version was registered: drop the cached latest model immediately.
        invalidate_model_cache()
        return {
            "run_id": record["run_id"],
            "model_name": settings.model_name,
            "version": record["version"],
            "final_loss": result.final_loss,
        }

    @app.post("/predict")
    async def predict(body: PredictRequest) -> dict[str, Any]:
        """Predict with the latest registered model version."""
        try:
            data = await latest_model()
        except Exception as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                f"MLflow unavailable: {exc}",
            ) from exc
        if data is None:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "no registered model; POST /train first",
            )
        model = LinearModel.from_dict(data, version=data.get("version"))
        return {
            "x": body.x,
            "y_pred": model.predict(body.x),
            "model_version": model.version,
        }

    return app
