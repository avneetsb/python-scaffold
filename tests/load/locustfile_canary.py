"""Canary load profile for a generated service through Traefik (scaffold-7xi.9.13).

Run via `make load-test` (PROFILE=canary is the default). The target is the service
named by LOAD_SERVICE (default: canary-svc — the name scripts/template_canary.sh
renders), reached at /<service>/... through Traefik. Traffic mix: the keyset list
(GET /items), the idempotent create (POST /items with a fresh Idempotency-Key —
requires the cache feature; 503 without it), a light ping and the runs API (POST /runs
creating the keyless reference workflow, GET /runs listing pages — mounted by the agent
feature since scaffold-7xi.10.8).
Latency is reported through the shared reporter like every profile (load_report).
"""

from __future__ import annotations

import os
import sys
import uuid
from pathlib import Path
from typing import Any

from locust import HttpUser, between, task

sys.path.insert(0, str(Path(__file__).resolve().parent))
from load_report import _write_report  # noqa: F401  (registers listeners)

SERVICE = os.environ.get("LOAD_SERVICE", "canary-svc")
PREFIX = f"/{SERVICE}"
WORKFLOW = "research-and-summarize"  # scaffold_agent.reference.WORKFLOW_NAME, keyless


class CanaryUser(HttpUser):
    """Drives one generated service: list (3), create (2), ping and the runs API (1 each)."""

    wait_time = between(0.1, 0.5)

    @task(3)
    def list_items(self) -> None:
        self.client.get(f"{PREFIX}/items", params={"limit": 10}, name=f"{PREFIX}/items")

    @task(2)
    def create_item(self) -> None:
        body: dict[str, Any] = {"name": f"load-{uuid.uuid4().hex[:12]}"}
        headers = {"Idempotency-Key": uuid.uuid4().hex}
        self.client.post(
            f"{PREFIX}/items", json=body, headers=headers, name=f"{PREFIX}/items#create"
        )

    @task(1)
    def ping(self) -> None:
        self.client.get(f"{PREFIX}/ping", name=f"{PREFIX}/ping")

    @task(1)
    def create_run(self) -> None:
        body = {"workflow": WORKFLOW, "run_id": uuid.uuid4().hex}
        self.client.post(f"{PREFIX}/runs", json=body, name=f"{PREFIX}/runs#create")

    @task(1)
    def list_runs(self) -> None:
        self.client.get(f"{PREFIX}/runs", params={"limit": 10}, name=f"{PREFIX}/runs")
