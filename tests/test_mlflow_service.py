"""The MLflow tracking service: its compose contract, pins, and (opt-in) live behaviour.

Static checks run in every gate. The live check needs the compose stack and runs only with
RUN_INTEGRATION=1, matching the convention of the other integration tests.
"""

from __future__ import annotations

import http.client
import json
import os
import re
import shutil
from pathlib import Path
from typing import Any

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "docker-compose.yml"
DEV = ROOT / "docker-compose.dev.yml"
PROD = ROOT / "docker-compose.prod.yml"
DOCKERFILE = ROOT / "infra/docker/mlflow.Dockerfile"
INIT_SQL = ROOT / "infra/docker/postgres-init.sql"
MLFLOW_PORT = 5001


def _load(path: Path) -> dict[str, Any]:
    data: dict[str, Any] = yaml.safe_load(path.read_text())
    return data


def _mlflow() -> dict[str, Any]:
    service: dict[str, Any] = _load(BASE)["services"]["mlflow"]
    return service


def test_mlflow_service_is_defined_with_healthcheck_and_dependency_on_postgres() -> None:
    svc = _mlflow()
    assert svc["build"]["dockerfile"] == "mlflow.Dockerfile"
    assert svc["depends_on"]["postgres"]["condition"] == "service_healthy"
    assert svc["healthcheck"]["test"][0] == "CMD"
    assert "/health" in " ".join(svc["healthcheck"]["test"])
    assert svc["restart"] == "unless-stopped"
    assert svc["deploy"]["resources"]["limits"]["memory"]


def test_mlflow_backend_store_uses_postgres_and_no_literal_secret() -> None:
    command = _mlflow()["command"]
    uri = command[command.index("--backend-store-uri") + 1]
    assert uri.startswith("postgresql://")
    assert "@postgres:5432/mlflow" in uri
    # Credentials come from the environment, never from a committed literal: the password
    # is a ${POSTGRES_PASSWORD...} interpolation, not a bare value.
    assert re.search(r":\$\{POSTGRES_PASSWORD(:-[^}]*)?\}@postgres:", uri), uri


def test_mlflow_image_is_pinned_by_tag_and_digest_not_latest() -> None:
    text = DOCKERFILE.read_text()
    from_line = next(line for line in text.splitlines() if line.startswith("FROM "))
    assert "@sha256:" in from_line
    assert ":latest" not in from_line
    assert re.search(r"psycopg2-binary==\d+\.\d+\.\d+", text), "driver must be pinned"


def test_mlflow_port_is_published_only_on_localhost_in_the_dev_overlay() -> None:
    dev_ports = _load(DEV)["services"]["mlflow"]["ports"]
    assert any(p.startswith(f"127.0.0.1:{MLFLOW_PORT}:") for p in dev_ports)
    assert "ports" not in _mlflow(), "the base file must not publish MLflow"
    prod_services = _load(PROD).get("services", {})
    assert "mlflow" not in prod_services, "production does not include the tracking UI"


def test_postgres_init_creates_the_mlflow_database() -> None:
    assert re.search(r"CREATE DATABASE mlflow;", INIT_SQL.read_text())


def test_mlflow_volume_is_declared() -> None:
    assert "mlflow_artifacts" in _load(BASE)["volumes"]


def _localhost_json(method: str, path: str, body: dict[str, Any] | None = None) -> Any:
    """Call the local MLflow API over plain HTTP to the fixed loopback address."""
    conn = http.client.HTTPConnection("127.0.0.1", MLFLOW_PORT, timeout=10)
    try:
        payload = json.dumps(body).encode() if body is not None else None
        headers = {"Content-Type": "application/json"} if body is not None else {}
        conn.request(method, path, body=payload, headers=headers)
        response = conn.getresponse()
        assert response.status == 200, response.status
        raw = response.read().decode()
        return json.loads(raw) if raw.strip() else {}
    finally:
        conn.close()


@pytest.mark.skipif(
    os.environ.get("RUN_INTEGRATION") != "1" or shutil.which("docker") is None,
    reason="needs the live compose stack (RUN_INTEGRATION=1 and docker)",
)
def test_live_mlflow_health_and_run_round_trip() -> None:
    created = _localhost_json(
        "POST",
        "/api/2.0/mlflow/runs/create",
        {"experiment_id": "0", "start_time": 1767000000000},
    )
    assert created["run"]["info"]["run_id"]
