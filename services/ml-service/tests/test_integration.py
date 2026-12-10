"""Integration: real dummy run recorded + registered in live MLflow.

Opt-in: ``RUN_INTEGRATION=1 uv run pytest services/ml-service/tests/test_integration.py``
Requires: ``make up`` (mlflow reachable at MLFLOW_TRACKING_URI, default localhost:5001).
"""

from __future__ import annotations

import os

import pytest

pytestmark = pytest.mark.skipif(
    os.environ.get("RUN_INTEGRATION") != "1",
    reason="set RUN_INTEGRATION=1 to run against the live stack",
)


def _uri() -> str:
    return os.environ.get("MLFLOW_TRACKING_URI", "http://localhost:5001")


def test_dummy_run_recorded_and_registered() -> None:
    from fastapi.testclient import TestClient
    from ml_service.config import Settings
    from ml_service.main import create_app

    app = create_app(settings=Settings(mlflow_uri=_uri()))
    with TestClient(app) as client:
        trained = client.post("/train", json={"n_samples": 120, "epochs": 200})
        assert trained.status_code == 201, trained.text
        body = trained.json()
        assert body["run_id"]
        assert body["version"]

        predicted = client.post("/predict", json={"x": 2.0})
        assert predicted.status_code == 200
        assert abs(predicted.json()["y_pred"] - 6.0) < 1.5

        health = client.get("/health").json()
        assert health["model_registered"] is True


def test_mlflow_registry_has_model() -> None:
    import mlflow

    mlflow.set_tracking_uri(_uri())
    client = mlflow.MlflowClient()
    name = os.environ.get("ML_MODEL_NAME", "scaffold-demo-model")
    versions = client.search_model_versions(f"name='{name}'")
    assert versions, "no registered model versions found"
