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

1. Run `make new-service name=<service> features=db,cache,queue,worker,agent` with only
   the features the spec needs. The generator renders the service, registers the workspace
   package and derives every registration; `python3 scripts/sync_services.py --check`
   keeps those registrations honest. Never copy an existing service directory by hand.
2. Reuse before writing: shared logic belongs in `libs/` (see the research-and-reuse
   skill), and tests start from the kit in `libs/scaffold-service` (pytest fixtures and
   the testing doubles) instead of new harness code.
3. Declare every route under the API conventions in the next section.
4. Before committing run `make check`, `python3 scripts/check_api_conventions.py`,
   `python3 scripts/sync_services.py --check` and the jscpd duplication gate.
5. Run `make accept SPEC=<slug>` once the service has a spec under `docs/specs/`.

## API conventions

Every declared route follows the platform contract: errors are
`application/problem+json` (RFC 9457) with `type`, `title`, `status`, `detail`
and `instance`, and list endpoints declare a bounded `limit` with a keyset page
([ADR-0017](../../../docs/adr/ADR.md)). The gate is
`python3 scripts/check_api_conventions.py` over every `services/*/openapi.json`;
a route that drifts from the contract fails the battery, not review.

## No duplication

Copy-pasted logic is a defect: the duplication gate
(`pnpm exec jscpd --config .jscpd.json`, threshold from
`docs/quality/duplication-baseline.md`) fails the battery above it. Fix a
finding by extracting into the owning lib (see the change-shared-lib skill),
never by suppressing the rule or renaming identifiers.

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
