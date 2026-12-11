"""API tests: train/predict/health with fake MLflow ops."""

from typing import Any


def test_health_without_registered_model(client: Any) -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["model_registered"] is False


def test_train_then_predict(client: Any) -> None:
    trained = client.post("/train", json={"n_samples": 100, "epochs": 200})
    assert trained.status_code == 201
    body = trained.json()
    assert body["run_id"] == "run-1"
    assert body["version"] == "1"
    assert body["final_loss"] < 1.0

    predicted = client.post("/predict", json={"x": 2.0})
    assert predicted.status_code == 200
    # Synthetic truth is y = 2.5x + 1 -> about 6 at x=2.
    assert abs(predicted.json()["y_pred"] - 6.0) < 1.0


def test_predict_without_model_conflicts(client: Any) -> None:
    resp = client.post("/predict", json={"x": 1.0})
    assert resp.status_code == 409


def test_train_validation(client: Any) -> None:
    assert client.post("/train", json={"n_samples": 0}).status_code == 422


def test_train_mlflow_down_returns_503(client: Any, ops: Any) -> None:
    ops.fail = True
    resp = client.post("/train", json={"n_samples": 50})
    assert resp.status_code == 503


def test_health_after_training(client: Any) -> None:
    client.post("/train", json={"n_samples": 50, "epochs": 20})
    body = client.get("/health").json()
    assert body["model_registered"] is True


def test_openapi_served(client: Any) -> None:
    schema = client.get("/openapi.json").json()
    assert schema["info"]["title"] == "ml-service"
    for path in ("/health", "/train", "/predict"):
        assert path in schema["paths"]


class _SlowOps:
    """Fake MLflow whose log_run blocks for a while, like a real tracking call."""

    def __init__(self) -> None:
        self.registered: dict[str, Any] | None = None

    def log_run(self, params: Any, losses: Any, model: Any) -> dict[str, Any]:
        import time

        time.sleep(0.5)
        self.registered = {**model, "version": "1"}
        return {"run_id": "run-1", "version": "1", "model_uri": "runs:/run-1/model"}

    def load_latest(self) -> dict[str, Any] | None:
        return self.registered


async def test_nonblocking_health_answers_while_train_runs() -> None:
    """/health must be served while a slow /train is still in flight (event loop free)."""
    import asyncio

    import httpx
    from ml_service.config import Settings
    from ml_service.main import create_app

    app = create_app(settings=Settings(mlflow_uri="http://fake"), ops=_SlowOps())
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        train_task = asyncio.create_task(client.post("/train", json={"n_samples": 50, "epochs": 5}))
        await asyncio.sleep(0.05)
        health = await client.get("/health")
        assert health.status_code == 200
        assert not train_task.done(), "/health waited for /train: event loop was blocked"
        train = await train_task
        assert train.status_code == 201


def test_model_cache_avoids_registry_roundtrip_per_predict(client: Any, ops: Any) -> None:
    """Repeated /predict within the TTL window reads the registry at most once."""
    client.post("/train", json={"n_samples": 50, "epochs": 20})
    calls = {"n": 0}
    original = ops.load_latest

    def counting() -> Any:
        calls["n"] += 1
        return original()

    ops.load_latest = counting
    for x in (1.0, 2.0, 3.0):
        assert client.post("/predict", json={"x": x}).status_code == 200
    assert calls["n"] <= 1


def test_model_cache_invalidated_by_train(client: Any, ops: Any) -> None:
    """A new /train clears the cache so the next /predict serves the new version."""
    client.post("/train", json={"n_samples": 50, "epochs": 20})
    assert client.post("/predict", json={"x": 1.0}).json()["model_version"] == "1"
    client.post("/train", json={"n_samples": 50, "epochs": 20})
    assert client.post("/predict", json={"x": 1.0}).json()["model_version"] == "2"
