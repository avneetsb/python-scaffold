"""Unit tests: training math, inference, config — no MLflow server."""

import pytest
from ml_service.config import Settings, load_settings
from ml_service.inference import LinearModel
from ml_service.train import generate_synthetic_data, train_linear


def test_synthetic_data_is_deterministic() -> None:
    a = generate_synthetic_data(20, seed=7)
    b = generate_synthetic_data(20, seed=7)
    assert a == b
    assert len(a) == 20


def test_train_recovers_synthetic_parameters() -> None:
    points = generate_synthetic_data(300, seed=3)
    result = train_linear(points, epochs=400, learning_rate=0.01)
    assert result.slope == pytest.approx(2.5, abs=0.2)
    assert result.intercept == pytest.approx(1.0, abs=0.5)
    assert result.losses[-1] < result.losses[0]
    assert result.n_samples == 300


def test_train_rejects_bad_inputs() -> None:
    with pytest.raises(ValueError):
        train_linear([], epochs=10, learning_rate=0.1)
    with pytest.raises(ValueError):
        train_linear([(1.0, 1.0)], epochs=0, learning_rate=0.1)
    with pytest.raises(ValueError):
        train_linear([(1.0, 1.0)], epochs=10, learning_rate=0.0)


def test_linear_model_predict_roundtrip() -> None:
    model = LinearModel(slope=2.0, intercept=1.0)
    assert model.predict(3.0) == 7.0
    data = model.to_dict()
    assert LinearModel.from_dict(data, version="1").predict(0.0) == 1.0


def test_settings_defaults() -> None:
    settings = Settings()
    assert settings.epochs > 0
    assert settings.learning_rate > 0


def test_load_settings_default_lr_is_stable(monkeypatch: pytest.MonkeyPatch) -> None:
    """Regression: GD on x~U(0,10) diverges above lr~0.029 (2/lambda_max).

    The env fallback in load_settings must stay below the stability bound —
    the dataclass default alone is not enough (it is not what the service uses).
    """
    monkeypatch.delenv("ML_LEARNING_RATE", raising=False)
    assert load_settings().learning_rate < 0.02


def test_load_settings_reads_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MLFLOW_TRACKING_URI", "http://mlflow.internal:5000")
    monkeypatch.setenv("ML_EPOCHS", "10")
    settings = load_settings()
    assert settings.mlflow_uri == "http://mlflow.internal:5000"
    assert settings.epochs == 10
