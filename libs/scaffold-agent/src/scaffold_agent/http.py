"""Run API router: create, get, list, cancel, approve, SSE events (scaffold-7xi.9.2).

Harvested from the workflow sample's api_runs.py (scaffold-ogp.4.6.3) so an agent service
mounts one router from the lib. The router is built from the store, the fanout and the
workflow registry, so the HTTP layer holds no state of its own. A run's status is derived
from its event log alone. Every event the API appends is published to the fanout, so live
followers see it. The events stream replays the log after ``Last-Event-ID`` and ends at the
run's terminal event. The sample copy is removed with the rest in P8; until
then the two copies are recorded interim duplication on the bead.
"""

from __future__ import annotations

from collections.abc import AsyncGenerator, Awaitable, Callable, Mapping
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from scaffold_core import ServiceUnavailableError
from scaffold_service.pagination import Page, decode_cursor, encode_cursor, limit_param
from scaffold_service.sse import SSEEvent, sse_response

from scaffold_agent.approval import decide
from scaffold_agent.events import RunEvent, dump_event
from scaffold_agent.fanout import RunFanout
from scaffold_agent.store_sql import SqlRunStore
from scaffold_agent.workflow import Workflow

_TERMINAL = frozenset({"failed", "cancelled", "succeeded"})


class CreateRunBody(BaseModel):
    workflow: str
    run_id: str
    input: dict[str, Any] | None = None


class ApproveBody(BaseModel):
    step: str
    approved: bool
    actor: str


class RunView(BaseModel):
    run_id: str
    workflow: str
    status: str


def derive_status(events: tuple[RunEvent, ...], steps: tuple[str, ...]) -> str:
    status = "running"
    done: set[str] = set()
    for event in events:
        if event.type == "run.failed":
            return "failed"
        if event.type == "run.cancelled":
            return "cancelled"
        if event.type == "approval.requested":
            status = "waiting_approval"
        elif event.type == "approval.decided":
            status = "running"
        elif event.type == "step.succeeded":
            done.add(event.payload.step)
    if steps and set(steps) <= done:
        return "succeeded"
    return status


# C901 accepted: closure factory; mccabe sums the six route handlers it builds.
def build_runs_router(  # noqa: C901
    store: SqlRunStore,
    fanout: RunFanout,
    workflows: Mapping[str, Workflow],
    start: Callable[[str, str], Awaitable[None]] | None = None,
    resume: Callable[[str, str], Awaitable[None]] | None = None,
) -> APIRouter:
    router = APIRouter(prefix="/runs", tags=["runs"])

    def _steps(workflow: str) -> tuple[str, ...]:
        return workflows[workflow].step_names() if workflow in workflows else ()

    async def _view(run_id: str) -> RunView:
        try:
            events = await store.events(run_id)
        except KeyError as exc:
            raise HTTPException(status_code=404, detail=f"unknown run '{run_id}'") from exc
        workflow = str(events[0].model_dump()["payload"]["workflow"])
        return RunView(
            run_id=run_id,
            workflow=workflow,
            status=derive_status(events, _steps(workflow)),
        )

    @router.post("", status_code=201, response_model=RunView)
    async def create_run(body: CreateRunBody) -> RunView:
        if body.workflow not in workflows:
            raise HTTPException(status_code=404, detail=f"unknown workflow '{body.workflow}'")
        try:
            await store.create_run(body.run_id, workflow=body.workflow, input=body.input)
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        try:
            for event in await store.events(body.run_id):
                await fanout.publish(event)
            if start is not None:
                await start(body.run_id, body.workflow)
        except Exception as exc:
            raise ServiceUnavailableError(
                f"queue dependency unavailable: {exc}", component="nats"
            ) from exc
        return await _view(body.run_id)

    @router.get("", response_model=Page[RunView])
    async def list_runs(
        limit: int = Depends(limit_param), cursor: str | None = None
    ) -> Page[RunView]:
        after: str | None = None
        if cursor is not None:
            position = decode_cursor(cursor)
            after = position.get("run_id")
            if not isinstance(after, str):
                raise HTTPException(status_code=400, detail="invalid cursor")
        page = await store.list_run_page(limit, after)
        events = await store.events_for([run_id for run_id, _ in page])
        items = []
        for run_id, workflow in page:
            steps = workflows[workflow].step_names() if workflow in workflows else ()
            run_events: tuple[RunEvent, ...] = events.get(run_id, ())
            items.append(
                RunView(
                    run_id=run_id,
                    workflow=workflow,
                    status=derive_status(run_events, steps),
                )
            )
        next_cursor = encode_cursor({"run_id": page[-1][0]}) if len(page) == limit else None
        return Page(items=items, next_cursor=next_cursor)

    @router.get("/{run_id}", response_model=RunView)
    async def get_run(run_id: str) -> RunView:
        return await _view(run_id)

    @router.post("/{run_id}/cancel", response_model=RunView)
    async def cancel_run(run_id: str) -> RunView:
        view = await _view(run_id)
        if view.status in _TERMINAL:
            raise HTTPException(status_code=409, detail=f"run is already {view.status}")
        event = await store.append_event(run_id, "run.cancelled", {"reason": "cancelled by client"})
        await fanout.publish(event)
        return await _view(run_id)

    @router.post("/{run_id}/approve", response_model=RunView)
    async def approve_step(run_id: str, body: ApproveBody) -> RunView:
        await _view(run_id)
        try:
            event = await decide(store, run_id, body.step, approved=body.approved, actor=body.actor)
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        await fanout.publish(event)
        if resume is not None:
            # Approved: the step runs. Rejected: the dispatcher records the run failure.
            await resume(run_id, body.step)
        return await _view(run_id)

    @router.get("/{run_id}/events")
    async def stream_events(run_id: str, request: Request) -> Any:
        view = await _view(run_id)
        steps = _steps(view.workflow)
        after = _after_seq(request.headers.get("last-event-id"))

        async def source(last_event_id: str | None) -> AsyncGenerator[SSEEvent, None]:
            done: set[str] = set()
            async for event in fanout.follow(run_id, after_seq=after):
                yield SSEEvent(data=dump_event(event), event=event.type, event_id=str(event.seq))
                if event.type in {"run.failed", "run.cancelled"}:
                    return
                if event.type == "step.succeeded":
                    done.add(event.payload.step)
                    if steps and set(steps) <= done:
                        return

        return sse_response(source, last_event_id=request.headers.get("last-event-id"))

    return router


def _after_seq(last_event_id: str | None) -> int:
    if last_event_id is not None and last_event_id.isdigit():
        return int(last_event_id)
    return 0
