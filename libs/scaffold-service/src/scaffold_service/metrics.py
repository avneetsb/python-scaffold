"""Prometheus instrumentation shared by every scaffold service.

Metric names are a dashboard contract (``http_requests_total``,
``http_request_duration_seconds``); do not rename them. The middleware labels by
matched route *template* so cardinality stays bounded, and unmatched paths carry
the ``unmatched`` sentinel. The scrape endpoint itself is never recorded.
"""

from __future__ import annotations

import contextlib
import time
from pathlib import Path

from prometheus_client import (
    CONTENT_TYPE_LATEST,
    Counter,
    Gauge,
    Histogram,
    generate_latest,
)
from starlette.responses import Response
from starlette.types import ASGIApp, Message, Receive, Scope, Send

METRICS_PATH = "/metrics"

REQUEST_COUNT = Counter(
    "http_requests_total",
    "HTTP requests by method, route template and status code.",
    ["method", "route", "status"],
)
REQUEST_LATENCY = Histogram(
    "http_request_duration_seconds",
    "HTTP request latency in seconds.",
    ["method", "route"],
    buckets=(0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0),
)


class MetricsMiddleware:
    """Record count + latency for every non-scrape request (pure ASGI, no BaseHTTPMiddleware).

    BaseHTTPMiddleware costs about 165 us per request (docs/perf/middleware-bench.md); this
    wrapper passes the messages through and reads the status from ``http.response.start``.
    """

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope["path"] == METRICS_PATH:
            await self.app(scope, receive, send)
            return
        started = time.perf_counter()
        status_code = 500

        async def send_with_status(message: Message) -> None:
            nonlocal status_code
            if message["type"] == "http.response.start":
                status_code = message["status"]
            await send(message)

        await self.app(scope, receive, send_with_status)
        route = getattr(scope.get("route"), "path", None) or "unmatched"
        method = scope["method"]
        REQUEST_COUNT.labels(method, str(route), str(status_code)).inc()
        REQUEST_LATENCY.labels(method, str(route)).observe(time.perf_counter() - started)


def metrics_response() -> Response:
    """Prometheus text exposition of the default registry."""
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)


PROCESS_MEMORY_LIMIT_BYTES = Gauge(
    "process_memory_limit_bytes",
    "Container memory limit in bytes read from cgroup; 0 when the process runs without a limit.",
)

_CGROUP_V2_MEMORY_MAX = Path("/sys/fs/cgroup/memory.max")
_CGROUP_V1_MEMORY_LIMIT = Path("/sys/fs/cgroup/memory/memory.limit_in_bytes")
# cgroup v1 reports a sentinel near 2**63 in memory.limit_in_bytes when no limit is set.
_CGROUP_UNLIMITED_SENTINEL = 1 << 62


def read_cgroup_memory_limit_bytes(
    *,
    v2_path: Path = _CGROUP_V2_MEMORY_MAX,
    v1_path: Path = _CGROUP_V1_MEMORY_LIMIT,
) -> int:
    """The container memory limit in bytes, or 0 when the process runs without one.

    cgroup v2 ``memory.max`` holds ``max`` when unlimited; cgroup v1
    ``memory.limit_in_bytes`` holds the sentinel above in that case. A host process
    (no cgroup file at all) also yields 0, so the MemoryNearLimit alert excludes it
    instead of dividing by zero. The paths are parameters so tests can feed fixtures.
    """
    try:
        raw = v2_path.read_text(encoding="utf-8").strip()
    except OSError:
        raw = ""
    if raw and raw != "max":
        with contextlib.suppress(ValueError):
            return int(raw)
    try:
        value = int(v1_path.read_text(encoding="utf-8").strip())
    except (OSError, ValueError):
        return 0
    return 0 if value >= _CGROUP_UNLIMITED_SENTINEL else value


# Read at scrape time, like the scaffold-db pool gauges: the limit a container was
# started with is what the alert must compare RSS against.
PROCESS_MEMORY_LIMIT_BYTES.set_function(lambda: read_cgroup_memory_limit_bytes())
