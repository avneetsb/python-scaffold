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
