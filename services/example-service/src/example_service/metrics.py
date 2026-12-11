"""Prometheus instrumentation for example-service (scaffold-c1m).

The HTTP metrics and middleware are owned by ``scaffold_service.metrics`` and
re-exported here, so each metric name is registered exactly once per process.
This module keeps only the service-specific build-info metric, whose name is a
test and dashboard contract.
"""

from __future__ import annotations

from prometheus_client import Info
from scaffold_service.metrics import (
    METRICS_PATH,
    REQUEST_COUNT,
    REQUEST_LATENCY,
    MetricsMiddleware,
    metrics_response,
)

__all__ = [
    "METRICS_PATH",
    "REQUEST_COUNT",
    "REQUEST_LATENCY",
    "SERVICE_INFO",
    "MetricsMiddleware",
    "metrics_response",
]

SERVICE_INFO = Info("example_service_info", "Static build information.")
SERVICE_INFO.info({"version": "0.1.0"})
