# Agent workflows

How to build agentic features on `libs/scaffold-agent`: step chains with retries
and budgets, approvals, the runs API, and fake-mode testing. The platform rules
live in [docs/architecture/ARCHITECTURE.md](../architecture/ARCHITECTURE.md);
this guide covers the agent library only.

## Workflows

A workflow is a named list of steps with explicit dependencies
(`depends_on`). The executor (`run_workflow`) walks the chain: a step that
already succeeded is skipped, missing dependencies abort the run with a named
`StepFailedError`, and every transition is an event in the run store
(`step.succeeded`, `step.requested`, …) so a run can be replayed and audited.
Generate the host service with `make new-service name=<svc> features=agent`;
never hand-copy a service.

## Tools

Steps call tools through the workflow spec, not ad-hoc handlers: each tool is
declared with its inputs and runs inside the step's retry policy. Permanent
failures (`PermanentStepError`) stop retries immediately; transient failures are
retried per the step's `retries` count. Keep tool effects idempotent and keyed
by run id — a replayed step must not double-apply.

## Budgets

Every workflow carries a `BudgetGuard`: steps check the budget before running
and a breach writes a `run.failed` event naming the guard kind, then raises.
Budgets are wall-clock or step counts declared per workflow; an unbounded agent
loop is a defect. Measure against the dashboards (`make metrics`) while a run is
in flight so a breach names its cause.

## Approvals

Steps flagged `requires_approval` pause the run: the executor requests approval
and waits; a rejection writes `run.failed` and raises `ApprovalRejectedError`.
Approval state is part of the run history, so an operator decision survives a
restart and the runs API exposes it.

## Runs API

The agent feature mounts the runs router: create a run, list runs with cursor
pagination, cancel a run, and follow it over SSE (`libs/scaffold-agent`'s fanout
replays missed events from the store after a disconnect). Errors render as
problem details; every endpoint is bounded and paginated per ADR-0017.

## Testing and evals

Run the workflow against the fake LLM — `LLM_MODE=fake uv run pytest` — so CI
never needs a model server; characterization tests pin step order, retries and
approval gates first. Prompt-driven behaviour gets eval cases under
`tests/evals/`, exercised with `make eval`; a regressed prompt is a defect.
`make check` stays green for lint, formats, types and the duplication gate.
