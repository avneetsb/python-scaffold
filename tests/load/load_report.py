"""Shared latency reporter for the load profiles.

Importing this module registers Locust listeners: every request's response time is collected,
and on test stop report.json and summary.md are written under $LOAD_ARTIFACT_DIR (default:
<repo>/.artifacts/verification/load/<UTC timestamp>). Both profiles import it, so their
reports share one schema and one set of percentile rules.
"""

from __future__ import annotations

import json
import math
import os
import statistics
import time
from collections import defaultdict
from pathlib import Path

# locust is an opt-in load tool, not a workspace dependency, and ships no type stubs.
from locust import events  # type: ignore[import-not-found]

ROOT = Path(__file__).resolve().parents[2]

# endpoint label -> response times in milliseconds
_TIMINGS: dict[str, list[float]] = defaultdict(list)
_START_TS: float = 0.0


@events.test_start.add_listener  # type: ignore[untyped-decorator]
def _mark_start(environment: object, **kwargs: object) -> None:
    global _START_TS
    _START_TS = time.time()


@events.request.add_listener  # type: ignore[untyped-decorator]
def _collect(
    request_type: str,
    name: str,
    response_time: float,
    response_length: float,
    **kwargs: object,
) -> None:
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


@events.test_stop.add_listener  # type: ignore[untyped-decorator]
def _write_report(environment: object, **kwargs: object) -> None:
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    out = Path(
        os.environ.get("LOAD_ARTIFACT_DIR") or ROOT / ".artifacts" / "verification" / "load" / stamp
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
