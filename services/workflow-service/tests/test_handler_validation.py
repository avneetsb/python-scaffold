"""The step.requested handler rejects malformed events and unknown workflows before dispatching."""

from __future__ import annotations

from typing import Any, cast

import pytest
from scaffold_agent.store import RunStore

from workflow_service.worker import build_handler


class _Event:
    """Stands in for a stored run event: only the workflow name in its payload matters here."""

    seq = 1

    def __init__(self, workflow: str) -> None:
        self._workflow = workflow

    def model_dump(self) -> dict[str, Any]:
        return {"payload": {"workflow": self._workflow}}


class _Store:
    def __init__(self, events: list[_Event] | None = None) -> None:
        self._events = events or []

    async def events(self, run_id: str) -> list[_Event]:
        return self._events


def _handler(events: list[_Event] | None = None) -> Any:
    return build_handler({}, cast(RunStore, _Store(events)), owner="test")


@pytest.mark.asyncio
async def test_malformed_json_is_rejected() -> None:
    with pytest.raises(ValueError, match="malformed step.requested event"):
        await _handler()(b"not json")


@pytest.mark.asyncio
async def test_event_without_run_id_is_rejected() -> None:
    with pytest.raises(ValueError, match="run_id is required"):
        await _handler()(b'{"step": "fetch"}')


@pytest.mark.asyncio
async def test_unregistered_workflow_is_rejected() -> None:
    with pytest.raises(KeyError, match="not registered in this worker"):
        await _handler([_Event("ghost")])(b'{"run_id": "r1", "step": "fetch"}')
