# Migration

Database schema is governed: all interaction goes through the ORM + Alembic
migrations (architecture rule 5). No raw DDL outside migrations. This guide
covers the full lifecycle: models, reversible migrations, backfills,
zero-downtime changes, keyset queries, and testing them.

## Models

SQLAlchemy models live in the service package and declare against the shared
`scaffold_db.Base`; its metadata is Alembic's `target_metadata`, so generated
revisions track the models exactly.

- **One database per service.** The generated `DbSettings` default is
  `postgresql+asyncpg://localhost:5432/<pkg>`; when several services share a
  cluster, `create_pooled_engine` accepts a `search_path` that pins the
  service's schema.
- **Deterministic constraint names.** `scaffold_db` exports a
  `NAMING_CONVENTION`, so constraints get stable names — a reliable
  `downgrade` depends on them.
- **Time-series tables are hypertables.** A composite primary key keeps
  `time` in the key, as hypertables require; compression and retention are
  configuration — see docs/architecture/TECH_STACK.md and
  [CONFIGURATION.md](../CONFIGURATION.md).

## Migrations

The db feature renders the migration machinery:

```text
services/<name>/            # generated service with the db feature
├── alembic.ini
└── migrations/
    ├── env.py              # async env; URL from the environment
    ├── script.py.mako      # revision template
    └── versions/           # one file per revision
```

Apply, create and roll back from the service directory:

```bash
cd services/<name>

# Apply all migrations to the target database
DATABASE_URL=postgresql+asyncpg://... uv run alembic upgrade head

# Create a new revision after changing models
uv run alembic revision --autogenerate -m "describe the change"

# Roll back one revision
uv run alembic downgrade -1
```

The stack does not migrate automatically. Apply revisions from host dev with
the command above, or set `PRE_START` in a service's compose environment to
run `alembic upgrade head` before the container starts — the shared Dockerfile
honours `PRE_START`.

Rules:

- `env.py` reads the URL from `DATABASE_URL` (or the `POSTGRES_*` vars) — no
  secrets in files.
- Never edit an applied migration in a shared branch — add a new one.
- The agent feature ships baseline revisions for runs/steps/events; a
  db-backed service adds its own revisions for its models.
- Every revision ships with the `downgrade` that undoes it, and both
  directions are exercised before commit (see Testing).

## Backfills

A backfill is a data migration: DML inside a revision, one concern per
revision, schema and data in separate revisions.

- Page by key, never load the table: update a bounded batch per transaction
  (`WHERE id > :last_key ORDER BY id LIMIT :batch`), advancing the key each
  round.
- Make it idempotent: a re-run after an interrupted backfill continues or is
  a no-op — guard on the target state, or use `ON CONFLICT DO NOTHING`.
- Keep it reversible: the revision clears exactly what it set, so
  `downgrade -1` stays honest.
- Large backfills run in batches outside the request path against the live
  database; watch saturation metrics while they run
  (docs/guides/OBSERVABILITY.md).

## Zero-downtime changes

No release stops traffic for a schema change: ship it as separate reversible
steps, each compatible with the code before and after it.

1. **Expand** — additive only: a nullable column or a new table, applied
   first. Old code ignores it.
2. **Dual-write** — ship code that writes the new shape alongside the old and
   reads the new one when present.
3. **Backfill** — migrate existing rows (previous section).
4. **Contract** — switch reads to the new shape, then drop the old one in a
   later migration, only after every consumer has shipped.

Never rename or retype a column in place on a live table: a rename is a drop
plus an add that locks the table and loses data mid-flight. Model it as
add-new, backfill, drop-old. Because the stack applies migrations at
`PRE_START` or from the host, old containers can still run against a new
schema between steps — additive-first is what keeps that safe.

## Queries

List endpoints page with keyset cursors (API conventions), never `OFFSET`: the
`Page[T]` model carries `items` and an opaque `next_cursor`; `limit` is
bounded to 1..200 with a default of 50 (`limit_param`). A cursor is
base64url-encoded JSON holding the keyset position of the last item, and one
that cannot be decoded is a 400 problem. The HTTP surface is owned by
[API design](API_DESIGN.md); `scaffold_service.pagination` holds the helpers.

The database side is a row comparison over the sort key plus a unique
tiebreak, indexed on both columns:

```sql
SELECT ... FROM items
WHERE (created_at, id) > (:cursor_time, :cursor_id)
ORDER BY created_at, id
LIMIT :limit;
```

Time-series queries keep the partitioning `time` column in the predicate so
TimescaleDB can prune chunks; the composite primary key from Models already
carries it.

## Testing

- **Drift check**: after `uv run alembic upgrade head`, an autogenerate
  revision must come out empty — models and schema agree. A non-empty diff is
  drift: fix the models or add the missing revision.
- **Round-trip**: on the integration tier (`RUN_INTEGRATION=1 uv run pytest`,
  which `make verify-full` runs against the live stack) apply `upgrade head`,
  then `downgrade -1`, then `upgrade head` again — both directions must be
  clean.
- **Wiring tests**: the db feature generates `test_db_wiring.py`; unit tests
  run on fakes and integration needs the live compose stack
  (docs/guides/TESTING.md).
