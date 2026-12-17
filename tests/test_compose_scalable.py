"""Application services are scalable: no fixed container names, no fixed host ports.

Infrastructure services (postgres, redis, nats, ...) keep their names; app services are
reached through Traefik, so `docker compose up --scale <app>=N` must work for them.
"""

from pathlib import Path
from typing import Any

import yaml

COMPOSE = Path(__file__).resolve().parents[1] / "docker-compose.yml"
# ui-app is the scaffold's only application service after the sample removal;
# `docker compose up --scale ui-app=N` must still work for it through Traefik.
APP_SERVICES = {"ui-app"}


def _services() -> dict[str, dict[str, Any]]:
    data = yaml.safe_load(COMPOSE.read_text())
    services: dict[str, dict[str, Any]] = data["services"]
    return services


def test_app_services_have_no_container_name() -> None:
    services = _services()
    named = [name for name in APP_SERVICES if "container_name" in services[name]]
    assert named == [], f"app services still pin container_name: {named}"


def test_app_services_publish_no_fixed_host_ports() -> None:
    services = _services()
    published = [
        f"{name}:{port}"
        for name in APP_SERVICES
        for port in services[name].get("ports", []) or []
        if isinstance(port, str) and ":" in port
    ]
    assert published == [], f"app services publish fixed host ports: {published}"
