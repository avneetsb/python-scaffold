"""Workflow load profile for workflow-service through Traefik (scaffold-ogp.5.3.2).

Run via `make load-test PROFILE=workflow`. The local stack runs the service in LLM_MODE=fake, so
each run completes with no LLM key and no network: this measures the API, store and worker path.

Traffic mix: start a research-and-summarize run with a unique run id and input URL, read the run
back, and list runs. Latency is reported through the same reporter as the example profile.
"""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from typing import Any

from locust import HttpUser, between, task

sys.path.insert(0, str(Path(__file__).resolve().parent))
from load_report import _write_report  # noqa: F401  (registers listeners)

WORKFLOW = "research-and-summarize"


class WorkflowUser(HttpUser):
    wait_time = between(0.1, 0.5)

    def on_start(self) -> None:
        self.run_ids: list[str] = []

    @task(3)
    def create_run(self) -> None:
        run_id = f"load-{uuid.uuid4().hex}"
        body: dict[str, Any] = {
            "run_id": run_id,
            "workflow": WORKFLOW,
            "input": {"url": "https://example.com/load"},
        }
        with self.client.post(
            "/workflows/runs", json=body, name="POST /workflows/runs", catch_response=True
        ) as resp:
            if resp.status_code == 201:
                self.run_ids.append(run_id)
                del self.run_ids[:-50]

    @task(2)
    def get_run(self) -> None:
        if not self.run_ids:
            return
        run_id = self.run_ids[-1]
        self.client.get(f"/workflows/runs/{run_id}", name="GET /workflows/runs/{id}")

    @task(1)
    def list_runs(self) -> None:
        self.client.get("/workflows/runs", name="GET /workflows/runs")
