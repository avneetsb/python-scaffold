"""Prometheus instrumentation shared by every scaffold service.

Metric names are a dashboard contract (``http_requests_total``,
``http_request_duration_seconds``); do not rename them. The middleware labels by
matched route *template* so cardinality stays bounded, and unmatched paths carry
the ``unmatched`` sentinel. The scrape endpoint itself is never recorded.
"""

from __future__ import annotations

import time

from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response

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


class MetricsMiddleware(BaseHTTPMiddleware):
    """Record count + latency for every non-scrape request."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        started = time.perf_counter()
        response = await call_next(request)
        if request.url.path == METRICS_PATH:
            return response
        route = getattr(request.scope.get("route"), "path", None) or "unmatched"
        REQUEST_COUNT.labels(request.method, str(route), str(response.status_code)).inc()
        REQUEST_LATENCY.labels(request.method, str(route)).observe(time.perf_counter() - started)
        return response


def metrics_response() -> Response:
    """Prometheus text exposition of the default registry."""
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
