"""The uvicorn runtime flags are explicit and env-driven in the service image."""

from pathlib import Path

DOCKERFILE = Path(__file__).resolve().parents[3] / "infra" / "docker" / "python-service.Dockerfile"


def _cmd() -> str:
    lines = [ln for ln in DOCKERFILE.read_text().splitlines() if ln.startswith("CMD")]
    assert lines, "Dockerfile has no CMD"
    return lines[-1]


def test_uvicorn_workers_env_driven() -> None:
    assert "UVICORN_WORKERS" in _cmd()
    assert "--workers" in _cmd()


def test_uvicorn_concurrency_limit_env_driven() -> None:
    assert "--limit-concurrency" in _cmd()
    assert "UVICORN_LIMIT_CONCURRENCY" in _cmd()


def test_uvicorn_graceful_shutdown_env_driven() -> None:
    assert "--timeout-graceful-shutdown" in _cmd()
    assert "UVICORN_GRACEFUL_SHUTDOWN_S" in _cmd()


def test_cmd_is_valid_exec_json() -> None:
    """Exec-form CMD must parse as a JSON array, or Docker silently falls back to shell form."""
    import json

    parsed = json.loads(_cmd()[len("CMD ") :])
    assert isinstance(parsed, list)
    assert all(isinstance(part, str) for part in parsed)
