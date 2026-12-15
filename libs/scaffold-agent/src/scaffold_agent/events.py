"""Versioned run event schema: one typed, append-only event stream (scaffold-ogp.4.3.2).

Every run activity is an event with a ``schema_version``, a ``run_id``, and a contiguous
``seq`` starting at 1. The seven types are a discriminated union on ``type``, so an unknown
type or an unsupported version fails validation rather than being read loosely. ``EventLog``
is append-only and enforces the invariants: the first event is run.created, every event
carries the same run id, and sequence numbers have no gaps.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter

SCHEMA_VERSION: Literal[1] = 1


class _Event(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")

    schema_version: Literal[1] = SCHEMA_VERSION
    run_id: str = Field(min_length=1)
    seq: int = Field(ge=1)


class _RunCreatedPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    workflow: str


class _StepStartedPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    step: str


class _TokenPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    step: str
    text: str


class _ToolCalledPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    step: str
    tool: str


class _StepSucceededPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    step: str
    prompt_ref: str | None = None
    output: str | None = None


class _ApprovalRequestedPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    step: str
    reason: str


class _ApprovalDecidedPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    step: str
    approved: bool
    actor: str


class _RunCancelledPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    reason: str


class _RunFailedPayload(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    error: str


class RunCreated(_Event):
    type: Literal["run.created"] = "run.created"
    payload: _RunCreatedPayload


class StepStarted(_Event):
    type: Literal["step.started"] = "step.started"
    payload: _StepStartedPayload


class Token(_Event):
    type: Literal["token"] = "token"
    payload: _TokenPayload


class ToolCalled(_Event):
    type: Literal["tool.called"] = "tool.called"
    payload: _ToolCalledPayload


class StepSucceeded(_Event):
    type: Literal["step.succeeded"] = "step.succeeded"
    payload: _StepSucceededPayload


class ApprovalRequested(_Event):
    type: Literal["approval.requested"] = "approval.requested"
    payload: _ApprovalRequestedPayload


class ApprovalDecided(_Event):
    type: Literal["approval.decided"] = "approval.decided"
    payload: _ApprovalDecidedPayload


class RunCancelled(_Event):
    type: Literal["run.cancelled"] = "run.cancelled"
    payload: _RunCancelledPayload


class RunFailed(_Event):
    type: Literal["run.failed"] = "run.failed"
    payload: _RunFailedPayload


RunEvent = Annotated[
    RunCreated
    | StepStarted
    | Token
    | ToolCalled
    | StepSucceeded
    | ApprovalRequested
    | ApprovalDecided
    | RunCancelled
    | RunFailed,
    Field(discriminator="type"),
]

_ADAPTER: TypeAdapter[RunEvent] = TypeAdapter(RunEvent)


def parse_event(raw: Mapping[str, Any]) -> RunEvent:
    """Validate one raw event dict against the schema. Unknown types and versions are rejected."""
    return _ADAPTER.validate_python(raw)


def dump_event(event: RunEvent) -> str:
    """Serialise one event as a single JSON document (one line of the stream)."""
    return event.model_dump_json()


# Retention window for a single run event log; overflow evicts the oldest events so a
# long-running or retry-heavy run cannot grow its log without bound.
DEFAULT_EVENT_LOG_MAX = 10_000


class EventLog:
    """Append-only run event log with a bounded retention window.

    Use ``append``; there is no way to mutate stored events. Past ``max_events`` the
    oldest events are evicted and seq validation continues from the retained window's
    head (``next_seq``), so history-based consumers see only that window.
    """

    def __init__(self, max_events: int = DEFAULT_EVENT_LOG_MAX) -> None:
        if max_events < 1:
            raise ValueError(f"max_events must be >= 1, got {max_events}")
        self._events: list[RunEvent] = []
        self._max_events = max_events
        self._head_seq = 1  # next expected seq; eviction advances it with the window

    @property
    def events(self) -> tuple[RunEvent, ...]:
        return tuple(self._events)

    @property
    def next_seq(self) -> int:
        """Seq the next append must carry; survives eviction of the retention window."""
        return self._head_seq + len(self._events)

    def append(self, event: RunEvent) -> None:
        if not self._events:
            if not isinstance(event, RunCreated):
                raise ValueError("the first event of a run must be run.created")
        else:
            run_id = self._events[0].run_id
            if event.run_id != run_id:
                raise ValueError(
                    f"event run_id '{event.run_id}' does not match log run_id '{run_id}'"
                )
        expected = self._head_seq + len(self._events)
        if event.seq != expected:
            raise ValueError(f"event seq must be {expected}, got {event.seq}")
        self._events.append(event)
        overflow = len(self._events) - self._max_events
        if overflow > 0:
            # Evict the oldest events; the seq basis moves with the retained window head.
            del self._events[:overflow]
            self._head_seq += overflow
