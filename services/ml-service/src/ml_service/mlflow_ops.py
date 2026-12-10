"""MLflow tracking + registry wiring.

``mlflow`` is imported lazily inside the methods so importing this module
performs no IO and unit tests never need a tracking server; tests inject a
fake through the :class:`MlflowOps` protocol.
"""

from __future__ import annotations

import json
from typing import Any, Protocol, runtime_checkable


@runtime_checkable
class MlflowOps(Protocol):
    """The two operations ml-service needs from a tracking backend."""

    def log_run(
        self,
        params: dict[str, Any],
        losses: list[float],
        model: dict[str, Any],
    ) -> dict[str, Any]: ...

    def load_latest(self) -> dict[str, Any] | None: ...


class RealMlflowOps:
    """Talks to a real MLflow tracking server and model registry."""

    def __init__(self, *, tracking_uri: str, experiment: str, model_name: str) -> None:
        self._uri = tracking_uri
        self._experiment = experiment
        self._model_name = model_name

    def log_run(
        self,
        params: dict[str, Any],
        losses: list[float],
        model: dict[str, Any],
    ) -> dict[str, Any]:
        import mlflow

        from ml_service.pyfunc_model import DemoPyfuncModel

        mlflow.set_tracking_uri(self._uri)
        mlflow.set_experiment(self._experiment)
        with mlflow.start_run() as run:
            mlflow.log_params(params)
            for step, loss in enumerate(losses):
                mlflow.log_metric("loss", loss, step=step)
            mlflow.log_dict(model, "model.json")
            mlflow.pyfunc.log_model(
                artifact_path="model",
                python_model=DemoPyfuncModel(float(model["slope"]), float(model["intercept"])),
                registered_model_name=self._model_name,
            )
            run_id = run.info.run_id
        client = mlflow.MlflowClient()
        versions = client.search_model_versions(f"name='{self._model_name}'")
        latest = max(versions, key=lambda v: int(v.version))
        return {
            "run_id": run_id,
            "version": latest.version,
            "model_uri": f"runs:/{run_id}/model",
        }

    def load_latest(self) -> dict[str, Any] | None:
        import mlflow

        mlflow.set_tracking_uri(self._uri)
        client = mlflow.MlflowClient()
        versions = client.search_model_versions(f"name='{self._model_name}'")
        if not versions:
            return None
        latest = max(versions, key=lambda v: int(v.version))
        run_id = latest.run_id
        if run_id is None:
            return None
        path = client.download_artifacts(run_id, "model.json")
        with open(path, encoding="utf-8") as handle:
            data: dict[str, Any] = json.load(handle)
        data["version"] = latest.version
        return data
