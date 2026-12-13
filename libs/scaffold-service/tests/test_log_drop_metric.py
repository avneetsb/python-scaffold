"""log_records_dropped_total rises when the Loki handler drops a record (scaffold-7xi.4.2)."""

from __future__ import annotations

import logging

from fastapi.testclient import TestClient
from prometheus_client import REGISTRY
from scaffold_logging import LokiHandler
from scaffold_service.app import create_service_app
from scaffold_service.logging import LOG_RECORDS_DROPPED


def _record(i: int) -> logging.LogRecord:
    return logging.LogRecord("t", logging.INFO, __file__, 1, f"msg {i}", None, None)


def test_log_drop_metric_counts_drops_from_a_full_queue() -> None:
    before = REGISTRY.get_sample_value("log_records_dropped_total") or 0.0

    async def send(payload: dict[str, object]) -> None:
        return None

    handler = LokiHandler(send=send, queue_maxsize=1, on_drop=LOG_RECORDS_DROPPED.inc)
    for i in range(4):  # one fits in the size-1 queue; the other three are dropped
        handler.emit(_record(i))

    assert handler.dropped == 3
    after = REGISTRY.get_sample_value("log_records_dropped_total") or 0.0
    assert after - before == 3


def test_log_drop_metric_is_served_on_metrics() -> None:
    app = create_service_app(title="t", version="0.0.0", description="d")
    with TestClient(app) as client:
        body = client.get("/metrics").text
    assert "log_records_dropped_total" in body
