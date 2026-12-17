---
name: change-data-model
description: Change the data model of an existing service — a new or changed table, column or index. Use when asked to "add a table", "add a column", "change an index", "write a migration" or "backfill existing rows". The schema stays governed — ORM models plus reversible Alembic migrations.
---

# Change the data model

## When to use

The request adds or changes a table, column or index in an existing
service's database, or backfills stored data. A brand-new service goes to
scaffold-new-work; an endpoint-only feature goes to add-feature.

## Clarify

Confirm once, with a recommended default for each: which service schema,
what changes (table, column or index), whether existing rows need a
backfill, and whether the change is additive or destructive. An absent
operator proceeds on the defaults; record what was assumed in the bead
notes.

## Steps

1. Change the ORM model first; every schema change travels as a migration
   — no raw DDL outside one (docs/guides/MIGRATION.md).
2. Generate the revision with
   `uv run alembic revision --autogenerate -m "describe the change"`, then
   read and edit it — autogenerate proposes, the author decides.
3. Make it reversible: write the matching `downgrade`, then verify both
   directions — `uv run alembic upgrade head` followed by
   `uv run alembic downgrade -1` each apply cleanly.
4. Backfill when the change is not purely additive: an idempotent data
   migration that pages through large tables instead of loading them whole.
5. Keep list queries over changed models paginated: bounded keyset `limit`
   per ADR-0017 (docs/adr/ADR.md), the contract the add-feature skill
   enforces.
6. Never edit an applied migration on a shared branch — add a new one.

## Gates

- Both directions pass on the service database and the backfill was
  verified on real rows.
- The test written for the change failed before it and passes after;
  `make check` is green for the workspace.
- `python3 scripts/check_skills.py` prints `skills ok` after any skill edit.

## Done when

The model change, migration and backfill are committed with the bead id,
the downgrade path is proven, and any doc that described the schema was
updated (or none described it).
