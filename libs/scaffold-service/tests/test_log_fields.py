"""Standard structured log fields: service, correlation_id, run_id, step_id (scaffold-ogp.5.1.3).

Every JSON log line carries the same four keys, so a run's logs can be selected in Loki by
run_id, and one request's logs by correlation_id, with no per-service special cases.
"""

from __future__ import annotations

import json
import logging

from scaffold_core.correlation import bind_correlation_id
from scaffold_service.logging import _JsonFormatter


def _record(**extra: object) -> logging.LogRecord:
    record = logging.LogRecord("wf", logging.INFO, __file__, 1, "step done", None, None)
    for key, value in extra.items():
        setattr(record, key, value)
    return record


def _line(record: logging.LogRecord) -> dict[str, object]:
    parsed: dict[str, object] = json.loads(_JsonFormatter("demo-service").format(record))
    return parsed


def test_log_fields_every_line_has_the_four_standard_keys() -> None:
    payload = _line(_record())
    for key in ("service", "correlation_id", "run_id", "step_id"):
        assert key in payload
    assert payload["service"] == "demo-service"
    assert payload["correlation_id"] is None
    assert payload["run_id"] is None
    assert payload["step_id"] is None


def test_log_fields_correlation_id_comes_from_the_bound_request() -> None:
    with bind_correlation_id("req-77"):
        payload = _line(_record())
    assert payload["correlation_id"] == "req-77"


def test_log_fields_run_and_step_come_from_the_record_extras() -> None:
    payload = _line(_record(run_id="run-9", step_id="publish"))
    assert payload["run_id"] == "run-9"
    assert payload["step_id"] == "publish"
