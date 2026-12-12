"""Opt-in load profile for example-service through Traefik (bead scaffold-b64).

Run via `make load-test` (guard + sane defaults), or directly:

    uv run --package example-service --extra load locust \
        -f tests/load/locustfile.py --host http://localhost \
        -u 10 -r 5 -t 60s --headless

Every response time is collected in-process. On test stop the run writes
report.json + summary.md carrying nearest-rank p50/p95/p99/max/avg/count per
endpoint plus an aggregate row, under $LOAD_ARTIFACT_DIR (default:
~/.agents/verification/load/<UTC timestamp>).

Profile shape: a weighted mix across the service's proving surfaces —
pooled-DB health read, cache-aside item list, item create (uuid-unique names,
so the unique constraint is exercised honestly), NATS event ingest, and a
TimescaleDB metric insert. Request failures surface in locust's own console
table and exit code; this reporter measures latency, not correctness.
"""

from __future__ import annotations

import sys
import uuid
from pathlib import Path

from locust import HttpUser, between, task

sys.path.insert(0, str(Path(__file__).resolve().parent))

from load_report import _write_report  # noqa: F401  (registers listeners)


class ExampleServiceUser(HttpUser):
    """Weighted mix across the proving surfaces of example-service."""

    wait_time = between(0.2, 1.0)

    @task(3)
    def health(self) -> None:
        self.client.get("/api/health", name="/api/health (GET)")

    @task(4)
    def list_items(self) -> None:
        self.client.get("/api/items", name="/api/items (GET, cache-aside)")

    @task(1)
    def create_item(self) -> None:
        body = {
            "name": f"load-{uuid.uuid4().hex[:12]}",
            "description": "created by load profile",
        }
        self.client.post("/api/items", json=body, name="/api/items (POST)")

    @task(2)
    def ingest_event(self) -> None:
        self.client.post(
            "/api/events",
            json={"type": "load-profile", "payload": {"seq": uuid.uuid4().hex[:8]}},
            name="/api/events (POST)",
        )

    @task(2)
    def ingest_metric(self) -> None:
        self.client.post(
            "/api/metrics/samples",
            json={"name": "load.probe", "value": 1.0, "tags": "source=load-test"},
            name="/api/metrics/samples (POST)",
        )
