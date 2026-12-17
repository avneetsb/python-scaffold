---
name: add-feature
description: Add a capability inside an existing service — a new endpoint, field or behaviour. Use when asked to "add a feature", "add an endpoint", "extend the service with X" or "the service should do Y". Beyond one endpoint, run intake first; a brand-new service goes to scaffold-new-work.
---

# Add a feature

## When to use

The request adds a capability inside an existing service: a new endpoint, a
field, or a behaviour change to what the service already does. A brand-new
service goes to scaffold-new-work; an idea without an accepted shape goes to
intake.

## Clarify

Confirm once, with a recommended default for each: which service, the endpoint
shape (method, path, payload), and whether existing behaviour changes. An
absent operator proceeds on the defaults; record what was assumed in the bead
notes.

## Steps

1. Scope it. One endpoint or less: continue here. More than one: run the
   intake skill first, then plan-from-spec to decompose the accepted spec into
   beads.
2. Write the failing test first; it pins the new contract
   (docs/guides/TESTING.md).
3. Implement with the shared libs, never a copy: `libs/scaffold-service`
   carries the pagination, problem-details and idempotency helpers. The API
   conventions are ADR-0017 (docs/adr/ADR.md): `application/problem+json`
   errors, a bounded keyset `limit`, and `Idempotency-Key` on retried POSTs.
   Errors follow docs/guides/ERROR_HANDLING.md; the end-to-end workflow is
   docs/guides/ADDING_NEW_FEATURES.md.
4. Update the contract in the same change: regenerate the service snapshot
   with `python3 scripts/openapi_snapshot.py --write`, then run `make gen-api`
   and `make gen-api-check` for the typed clients. Never hand-edit a generated
   client.
5. Follow docs/guides/CODING_STANDARDS.md for style and structure rules; this
   skill does not repeat the guides.

## Gates

- The new test failed before the implementation and passes after it;
  `make check` is green for the workspace.
- `python3 scripts/check_api_conventions.py` passes over the updated snapshot:
  list endpoints keep a bounded `limit` and every declared error response
  stays `application/problem+json`.
- `python3 scripts/check_skills.py` prints `skills ok` after any skill edit.

## Done when

The feature is committed with its bead id, the OpenAPI snapshot and typed
clients were regenerated in that same commit, and any doc that described the
endpoint was updated (or none described it).
