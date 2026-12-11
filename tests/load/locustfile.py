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

import json
import math
import os
import statistics
import time
import uuid
from collections import defaultdict
from pathlib import Path

from locust import HttpUser, between, events, task

# endpoint label -> response times in milliseconds
_TIMINGS: dict[str, list[float]] = defaultdict(list)
_START_TS: float = 0.0


@events.test_start.add_listener
def _mark_start(environment, **kwargs) -> None:
    global _START_TS
    _START_TS = time.time()


@events.request.add_listener
def _collect(request_type, name, response_time, response_length, **kwargs) -> None:
    _TIMINGS[f"{request_type} {name}"].append(response_time)


def _percentile(ordered: list[float], pct: float) -> float | None:
    """Nearest-rank percentile — the conventional choice for load reports."""
    if not ordered:
        return None
    rank = max(0, min(len(ordered) - 1, math.ceil(pct / 100 * len(ordered)) - 1))
    return round(ordered[rank], 1)


def _summarize(values: list[float]) -> dict[str, object]:
    ordered = sorted(values)
    return {
        "count": len(ordered),
        "avg_ms": round(statistics.fmean(ordered), 1) if ordered else None,
        "p50_ms": _percentile(ordered, 50),
        "p95_ms": _percentile(ordered, 95),
        "p99_ms": _percentile(ordered, 99),
        "max_ms": round(ordered[-1], 1) if ordered else None,
    }


@events.test_stop.add_listener
def _write_report(environment, **kwargs) -> None:
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    out = Path(
        os.environ.get("LOAD_ARTIFACT_DIR")
        or Path.home() / ".agents" / "verification" / "load" / stamp
    )
    out.mkdir(parents=True, exist_ok=True)

    endpoints = {label: _summarize(times) for label, times in sorted(_TIMINGS.items())}
    aggregate = _summarize([t for times in _TIMINGS.values() for t in times])
    report = {
        "generated_utc": stamp,
        "host": getattr(environment, "host", None),
        "duration_s": round(time.time() - _START_TS, 1) if _START_TS else None,
        "endpoints": endpoints,
        "aggregate": aggregate,
    }
    (out / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    lines = [
        f"# Load profile report — {stamp}",
        "",
        f"- host: {report['host']}",
        f"- duration: {report['duration_s']}s",
        "",
        "| Endpoint | Count | Avg ms | p50 ms | p95 ms | p99 ms | Max ms |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    for label, row in {**endpoints, "AGGREGATE": aggregate}.items():
        lines.append(
            f"| {label} | {row['count']} | {row['avg_ms']} | {row['p50_ms']} "
            f"| {row['p95_ms']} | {row['p99_ms']} | {row['max_ms']} |"
        )
    (out / "summary.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"load report artifacts: {out}")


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
