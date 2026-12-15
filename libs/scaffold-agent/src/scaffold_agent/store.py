"""RunStore protocol with an in-memory implementation (scaffold-ogp.4.3.3).

The engine depends on the ``RunStore`` protocol, not on a database. Every mutation is a
validated event appended to the run's ``EventLog``. A step is claimed by one owner at a time,
so two workers cannot both run it, and only the holder may complete it. A completed step is
never claimed again. The in-memory store performs no await between checking and setting a
claim, so concurrent claims are atomic under asyncio. A Postgres store must pass the same
contract tests.
"""

from __future__ import annotations

from typing import Any, Protocol

from scaffold_agent.events import EventLog, RunEvent, parse_event


class RunStore(Protocol):
    async def create_run(
        self, run_id: str, workflow: str, input: dict[str, Any] | None = None
    ) -> None: ...

    async def run_input(self, run_id: str) -> dict[str, Any] | None: ...

    async def append_event(
        self, run_id: str, type_name: str, payload: dict[str, Any]
    ) -> RunEvent: ...

    async def events(self, run_id: str) -> tuple[RunEvent, ...]: ...

    async def claim_step(self, run_id: str, step: str, owner: str) -> bool: ...

    async def release_step(self, run_id: str, step: str, owner: str) -> None: ...

    async def complete_step(
        self,
        run_id: str,
        step: str,
        owner: str,
        prompt_ref: str | None = None,
        output: str | None = None,
    ) -> RunEvent: ...


# Upper bound on retained runs for InMemoryRunStore; past it the oldest run leaves all
# four structures together so no partial state survives eviction.
MAX_RETAINED_RUNS = 1000


class InMemoryRunStore:
    def __init__(self, max_retained_runs: int = MAX_RETAINED_RUNS) -> None:
        if max_retained_runs < 1:
            raise ValueError(f"max_retained_runs must be >= 1, got {max_retained_runs}")
        self._logs: dict[str, EventLog] = {}
        self._claims: dict[tuple[str, str], str] = {}
        self._done: set[tuple[str, str]] = set()
        self._inputs: dict[str, dict[str, Any]] = {}
        self._max_retained_runs = max_retained_runs

    def _log(self, run_id: str) -> EventLog:
        try:
            return self._logs[run_id]
        except KeyError as exc:
            raise KeyError(f"unknown run '{run_id}'") from exc

    async def create_run(
        self, run_id: str, workflow: str, input: dict[str, Any] | None = None
    ) -> None:
        if run_id in self._logs:
            raise ValueError(f"run '{run_id}' already exists")
        if input is not None:
            self._inputs[run_id] = dict(input)
        log = EventLog()
        log.append(
            parse_event(
                {
                    "schema_version": 1,
                    "run_id": run_id,
                    "seq": 1,
                    "type": "run.created",
                    "payload": {"workflow": workflow},
                }
            )
        )
        self._logs[run_id] = log
        while len(self._logs) > self._max_retained_runs:
            oldest = next(iter(self._logs))
            del self._logs[oldest]
            self._inputs.pop(oldest, None)
            self._claims = {k: v for k, v in self._claims.items() if k[0] != oldest}
            self._done = {k for k in self._done if k[0] != oldest}

    async def run_input(self, run_id: str) -> dict[str, Any] | None:
        self._log(run_id)
        stored = self._inputs.get(run_id)
        return None if stored is None else dict(stored)

    async def append_event(self, run_id: str, type_name: str, payload: dict[str, Any]) -> RunEvent:
        log = self._log(run_id)
        event = parse_event(
            {
                "schema_version": 1,
                "run_id": run_id,
                "seq": log.next_seq,
                "type": type_name,
                "payload": payload,
            }
        )
        log.append(event)
        return event

    async def events(self, run_id: str) -> tuple[RunEvent, ...]:
        return self._log(run_id).events

    async def claim_step(self, run_id: str, step: str, owner: str) -> bool:
        self._log(run_id)
        key = (run_id, step)
        if key in self._done or key in self._claims:
            return False
        self._claims[key] = owner
        await self.append_event(run_id, "step.started", {"step": step})
        return True

    async def release_step(self, run_id: str, step: str, owner: str) -> None:
        self._log(run_id)
        key = (run_id, step)
        holder = self._claims.get(key)
        if holder != owner:
            raise PermissionError(f"step '{step}' is held by {holder!r}, not {owner!r}")
        del self._claims[key]

    async def complete_step(
        self,
        run_id: str,
        step: str,
        owner: str,
        prompt_ref: str | None = None,
        output: str | None = None,
    ) -> RunEvent:
        self._log(run_id)
        key = (run_id, step)
        holder = self._claims.get(key)
        if holder != owner:
            raise PermissionError(f"step '{step}' is held by {holder!r}, not {owner!r}")
        del self._claims[key]
        self._done.add(key)
        return await self.append_event(
            run_id,
            "step.succeeded",
            {"step": step, "prompt_ref": prompt_ref, "output": output},
        )
