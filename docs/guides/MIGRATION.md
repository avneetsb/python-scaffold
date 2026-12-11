# Migration

Database schema is governed: all interaction goes through the ORM + Alembic
migrations (architecture rule 5). No raw DDL outside migrations.

## Layout

```text
services/example-service/
├── alembic.ini
└── migrations/
    ├── env.py              # async env; URL from the environment
    ├── script.py.mako      # revision template
    └── versions/           # one file per revision
```

## Workflow

```bash
cd services/example-service

# Apply all migrations to the target database
DATABASE_URL=postgresql+asyncpg://... uv run alembic upgrade head

# Create a new revision after changing models
uv run alembic revision --autogenerate -m "describe the change"

# Roll back one revision
uv run alembic downgrade -1
```

Under Docker Compose, `make up` runs `alembic upgrade head` at
example-service container start (migrate-first CMD), so a fresh volume is
provisioned automatically. The manual command above remains the host-dev
path for when you point migrations at a database outside the stack.

## Rules

- `env.py` reads the URL from `DATABASE_URL` (or the `POSTGRES_*` vars) — no
  secrets in files.
- `target_metadata` is the shared `scaffold_db.Base` metadata, so migrations
  track the models exactly.
- The baseline migration creates `item` + `metric_sample` and converts
  `metric_sample` into a TimescaleDB hypertable (guarded so it also runs on
  plain PostgreSQL).
- Never edit an applied migration in a shared branch — add a new one.

## Time-series

`metric_sample` is a hypertable (TimescaleDB). The composite primary key keeps
`time` in the key, as hypertables require. See
[CONFIGURATION.md](../CONFIGURATION.md) for the database environment surface.
