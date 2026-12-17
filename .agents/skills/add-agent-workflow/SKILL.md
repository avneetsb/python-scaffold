---
name: add-agent-workflow
description: Add a new LLM-driven or multi-step workflow. Use when asked to "add an agent workflow", "chain steps with an LLM", "automate a multi-step job", or when a feature needs retries, timeouts and budgets around LLM calls. Generates or reuses an agent-feature service and proves it with fake-LLM tests and eval cases.
---

# Add an agent workflow

## When to use

The request needs an LLM call inside a multi-step job: a step chain with
retries, timeouts, approval gates or a budget around model calls. A single
endpoint without steps goes to add-feature; an existing workflow that misbehaves
goes to fix-bug or diagnose-failure.

## Clarify

Confirm once, with a recommended default for each: whether an existing service
can host the workflow or a new agent-feature service is needed, the step list
with its dependencies, and the budget ceiling (tokens or wall-clock). An absent
operator proceeds on the defaults; record what was assumed in the bead notes
(AGENTS.md rule).

## Steps

1. Generate or reuse: `make new-service name=<svc> features=agent` renders the
   agent feature (router, runtime, fake-LLM test kit); never hand-copy a service.
2. Declare the steps with their contract — retries, `timeout_seconds`,
   idempotent step effects keyed by run id, and an explicit budget — in the
   workflow spec, not in ad-hoc handlers (docs/LIBS_INDEX.md names the lib
   surface; per-lib pages live under docs/libs/).
3. Test with the fake LLM: `LLM_MODE=fake uv run pytest` exercises the
   workflow without a model server; characterization tests for step ordering
   and retry behaviour come first (docs/guides/TESTING.md).
4. Add eval cases under `tests/evals/` for the prompt-driven parts and run
   `make eval`; a workflow whose prompts regress is a defect, not noise.
5. Re-run `make check`; the battery includes the conventions and duplication
   gates that keep generated services honest.

## Gates

- `LLM_MODE=fake uv run pytest` green — no test may require a live model.
- `make eval` green for the added cases; failures name the case and diff.
- Every step declares retries, timeout and idempotency; budgets are stated,
  never implicit.
- `make check` green (lint, format, types, tests) and jscpd clean.

## Done when

The workflow service is committed with the bead id, its steps carry the
declared contract, fake-LLM tests and eval cases pass in the same commit, and
the budget ceiling is recorded in the bead notes and the skill-facing docs.
