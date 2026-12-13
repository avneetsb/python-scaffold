"""Prometheus instrumentation shared by every scaffold service.

Metric names are a dashboard contract (``http_requests_total``,
``http_request_duration_seconds``); do not rename them. The middleware labels by
matched route *template* so cardinality stays bounded, and unmatched paths carry
the ``unmatched`` sentinel. The scrape endpoint itself is never recorded.
"""

from __future__ import annotations

import time

from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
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
