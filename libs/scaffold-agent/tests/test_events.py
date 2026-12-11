"""Versioned run event schema: one typed, append-only event stream (scaffold-ogp.4.3.2).

Events: run.created, step.started, token, tool.called, step.succeeded, approval.requested,
run.failed. Every event carries ``schema_version``. A log is append-only and has contiguous
sequence numbers, one run id, and starts with run.created.
"""

from __future__ import annotations

import json
from typing import Any

import pytest
from pydantic import ValidationError
from scaffold_agent.events import (
    SCHEMA_VERSION,
    EventLog,
    RunCreated,
    RunEvent,
    StepStarted,
    dump_event,
    parse_event,
)

RUN = "run-1"


def _payloads() -> list[dict[str, Any]]:
    return [
        {"type": "run.created", "payload": {"workflow": "summarise"}},
        {"type": "step.started", "payload": {"step": "fetch"}},
        {"type": "token", "payload": {"step": "draft", "text": "Hel"}},
        {"type": "tool.called", "payload": {"step": "fetch", "tool": "http_fetch"}},
        {"type": "step.succeeded", "payload": {"step": "fetch", "prompt_ref": "p/v1@abc"}},
        {"type": "approval.requested", "payload": {"step": "publish", "reason": "external write"}},
        {"type": "run.failed", "payload": {"error": "timeout"}},
    ]


@pytest.mark.parametrize("body", _payloads(), ids=lambda b: b["type"])
def test_events_every_type_round_trips_with_schema_version(body: dict[str, Any]) -> None:
    raw = {"schema_version": SCHEMA_VERSION, "run_id": RUN, "seq": 1, **body}
    event = parse_event(raw)
    assert event.schema_version == 1
    assert event.type == body["type"]
    again = parse_event(json.loads(dump_event(event)))
    assert again == event


def test_events_unknown_type_is_rejected() -> None:
    raw = {"schema_version": 1, "run_id": RUN, "seq": 1, "type": "run.exploded", "payload": {}}
    with pytest.raises(ValidationError):
        parse_event(raw)


def test_events_unsupported_schema_version_is_rejected() -> None:
    raw = {
        "schema_version": 2,
        "run_id": RUN,
        "seq": 1,
        "type": "run.created",
        "payload": {"workflow": "w"},
    }
    with pytest.raises(ValidationError):
        parse_event(raw)


def test_events_missing_payload_field_is_rejected() -> None:
    raw = {"schema_version": 1, "run_id": RUN, "seq": 1, "type": "step.started", "payload": {}}
    with pytest.raises(ValidationError):
        parse_event(raw)


def test_events_log_starts_with_run_created_and_numbers_contiguously() -> None:
    log = EventLog()
    log.append(RunCreated.model_validate({"run_id": RUN, "seq": 1, "payload": {"workflow": "w"}}))
    log.append(StepStarted.model_validate({"run_id": RUN, "seq": 2, "payload": {"step": "a"}}))
    assert [e.seq for e in log.events] == [1, 2]

    with pytest.raises(ValueError, match="seq"):
        log.append(StepStarted.model_validate({"run_id": RUN, "seq": 5, "payload": {"step": "b"}}))


def test_events_log_refuses_a_first_event_that_is_not_run_created() -> None:
    log = EventLog()
    with pytest.raises(ValueError, match=r"run\.created"):
        log.append(StepStarted.model_validate({"run_id": RUN, "seq": 1, "payload": {"step": "a"}}))


def test_events_log_refuses_a_second_run_id() -> None:
    log = EventLog()
    log.append(RunCreated.model_validate({"run_id": RUN, "seq": 1, "payload": {"workflow": "w"}}))
    with pytest.raises(ValueError, match="run_id"):
        log.append(
            StepStarted.model_validate({"run_id": "other", "seq": 2, "payload": {"step": "a"}})
        )


def test_events_log_is_append_only_and_exposes_a_copy() -> None:
    log = EventLog()
    log.append(RunCreated.model_validate({"run_id": RUN, "seq": 1, "payload": {"workflow": "w"}}))
    snapshot = log.events
    assert isinstance(snapshot, tuple)
    assert not hasattr(log, "__setitem__")
    assert not hasattr(log, "pop")
    assert len(log.events) == 1


def test_events_stream_serialises_to_json_lines_and_parses_back() -> None:
    log = EventLog()
    log.append(RunCreated.model_validate({"run_id": RUN, "seq": 1, "payload": {"workflow": "w"}}))
    log.append(StepStarted.model_validate({"run_id": RUN, "seq": 2, "payload": {"step": "a"}}))
    lines = "\n".join(dump_event(e) for e in log.events)
    restored = [parse_event(json.loads(line)) for line in lines.splitlines()]
    assert restored == list(log.events)


def test_events_base_type_is_exported_for_annotations() -> None:
    event: RunEvent = RunCreated.model_validate(
        {"run_id": RUN, "seq": 1, "payload": {"workflow": "w"}}
    )
    assert event.type == "run.created"
