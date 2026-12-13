"""Shared logging setup for scaffold services: stderr always, Loki when configured.

Configuration lives here once. Services call :func:`configure_logging` at startup
with their own service label, so every log line and Loki stream is attributable.
Calling it repeatedly is safe: handlers are installed at most once per kind.
"""

from __future__ import annotations

import json
import logging
from typing import Any

from prometheus_client import Counter
from scaffold_core.correlation import current_correlation_id
from scaffold_logging import LokiHandler

# Exported on /metrics as log_records_dropped_total: a non-zero rate means Loki shipping is behind.
LOG_RECORDS_DROPPED = Counter(
    "log_records_dropped_total", "Log records dropped by the Loki handler when its queue was full"
)

_TEXT_FORMAT = "%(asctime)s %(levelname)s %(name)s %(message)s"


class _JsonFormatter(logging.Formatter):
    """One JSON object per line, with the service label on every record."""

    def __init__(self, service: str) -> None:
        super().__init__()
        self._service = service

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "time": self.formatTime(record),
            "level": record.levelname,
            "logger": record.name,
            "service": self._service,
            "correlation_id": current_correlation_id(),
            "run_id": getattr(record, "run_id", None),
            "step_id": getattr(record, "step_id", None),
            "status": getattr(record, "status", None),
            "route": getattr(record, "route", None),
            "problem_type": getattr(record, "problem_type", None),
            "message": record.getMessage(),
        }
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, sort_keys=True)


def configure_logging(
    *,
    level: str,
    service: str,
    loki_url: str = "",
    json_format: bool = False,
) -> None:
    """Configure root logging for a service.

    ``level`` is a standard level name. ``json_format`` switches stderr to one JSON
    object per line. A non-empty ``loki_url`` adds an asynchronous Loki handler
    labelled with ``service``.
    """
    root = logging.getLogger()
    root.setLevel(level.upper())
    if not any(type(h) is logging.StreamHandler for h in root.handlers):
        stderr = logging.StreamHandler()
        stderr.setFormatter(
            _JsonFormatter(service) if json_format else logging.Formatter(_TEXT_FORMAT)
        )
        root.addHandler(stderr)
    if loki_url and not any(isinstance(h, LokiHandler) for h in root.handlers):
        loki = LokiHandler(
            url=f"{loki_url.rstrip('/')}/loki/api/v1/push",
            labels={"service": service},
            on_drop=LOG_RECORDS_DROPPED.inc,
        )
        # Attached but not started: the shipper needs a running event loop, and
        # create_app runs before uvicorn starts one. Services call
        # start_log_shipping() from their async startup.
        root.addHandler(loki)


async def start_log_shipping() -> None:
    """Start the background shipper of every attached Loki handler.

    Call from async startup (inside the running loop). Idempotent.
    """
    for handler in logging.getLogger().handlers:
        if isinstance(handler, LokiHandler):
            handler.start()
