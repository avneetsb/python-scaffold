# Migration

Database schema is governed: all interaction goes through the ORM + Alembic
migrations (architecture rule 5). No raw DDL outside migrations.

## Layout

```text
services/<name>/            # generated service with the db feature
├── alembic.ini
└── migrations/
    ├── env.py              # async env; URL from the environment
    ├── script.py.mako      # revision template
    └── versions/           # one file per revision
```

## Workflow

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

## Rules

- `env.py` reads the URL from `DATABASE_URL` (or the `POSTGRES_*` vars) — no
  secrets in files.
- `target_metadata` is the shared `scaffold_db.Base` metadata, so migrations
  track the models exactly.
- The agent feature ships baseline revisions for runs/steps/events; a
  db-backed service adds its own revisions for its models.
- Never edit an applied migration in a shared branch — add a new one.

## Time-series

Time-series tables are TimescaleDB hypertables. A composite primary key keeps
`time` in the key, as hypertables require. See
[CONFIGURATION.md](../CONFIGURATION.md) for the database environment surface.
