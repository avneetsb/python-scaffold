---
name: scaffold-new-work
description: Create services, workflows, UI client wiring and dashboards only through the generators and conventions, never by hand-copying files.
---

# Scaffold new work

## When to use

A change adds a service, a workflow, a UI client or a dashboard.

## Clarify

Confirm the component type: service, workflow, UI client or dashboard. The steps below depend on it.

## Steps

Use the section for your component type below, and only the generator or documented convention it names.

## Gates

`make check` passes for the new component (lint, types and tests), and `scripts/check_skills.py` passes for any skill touched.

## Done when

The generator's gates pass on the new component, and the decision is recorded with `make adr` when it is architectural.

Use when a change adds a service, a workflow, a UI client, or a dashboard. The rule: create new
components through the generator or the documented convention, so the gates and the import
contracts apply from the first commit.

## Add a service

1. Run `make new-service name=<service>`. It renders the template, registers the workspace package,
   and generates the tests. Do not copy an existing service directory by hand.
2. Run `make check` (the fast tier). Confirm the generated service passes lint, types and tests.
3. Run `make accept SPEC=<slug>` once the service has a spec under `docs/specs/`.

## Add a workflow

1. Define the workflow with the step API in `libs/scaffold-agent`. Each step declares its retries,
   timeout and idempotency.
2. Register it where the worker builds its registry (`services/workflow-service/.../worker.py`).
3. Add the step names to the Run API documentation through the OpenAPI snapshot: run
   `python3 scripts/openapi_snapshot.py --write` and commit the snapshot.

## Wire the UI client

1. Regenerate the typed clients with `make gen-api`. Never hand-write request or response shapes.
2. Run `make gen-api-check` before committing so a stale client fails the gate.

## Add a dashboard

Dashboards are provisioned from code under `infra/`, not edited in the Grafana UI. Add the JSON
next to the existing provisioning files and confirm `make check` passes.

## Record the decision

Record any architectural choice with `make adr TITLE="..."`, then fill in its Context, Decision and
Consequences.

## Verification

Run `python3 scripts/check_skills.py` after editing this file. It must print `skills ok`.
