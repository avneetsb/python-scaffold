"""Test fixtures: fake MLflow ops (no tracking server needed)."""

from __future__ import annotations

from typing import Any

import pytest
from fastapi.testclient import TestClient
from ml_service.config import Settings
from ml_service.main import create_app
from scaffold_service.pytest_kit import ClientForApp


class FakeMlflowOps:
    """Records calls; serves a canned registered model after training."""

    def __init__(self) -> None:
        self.runs: list[dict[str, Any]] = []
        self.registered: dict[str, Any] | None = None
        self.fail = False

    def log_run(
        self,
        params: dict[str, Any],
        losses: list[float],
        model: dict[str, Any],
    ) -> dict[str, Any]:
        if self.fail:
            raise RuntimeError("mlflow down")
        self.runs.append({"params": params, "losses": losses, "model": model})
        version = str(len(self.runs))
        self.registered = {**model, "version": version}
        return {
            "run_id": f"run-{version}",
            "version": version,
            "model_uri": f"runs:/run-{version}/model.json",
        }

    def load_latest(self) -> dict[str, Any] | None:
        if self.fail:
            raise RuntimeError("mlflow down")
        return self.registered


@pytest.fixture()
def ops() -> FakeMlflowOps:
    return FakeMlflowOps()


@pytest.fixture()
def client(ops: FakeMlflowOps, client_for_app: ClientForApp) -> TestClient:
    return client_for_app(create_app(settings=Settings(mlflow_uri="http://fake"), ops=ops))
