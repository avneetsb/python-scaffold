# Docker configurations

The stack is Docker Compose only: one base file, two overlays, and one shared image
recipe for every Python service. Platform components live under `infra/`. This page is
the how-to for changing containers, images, volumes and limits; component rationale
lives in [Tech stack](../architecture/TECH_STACK.md), routing in
[Networking](NETWORKING.md).

## The compose files

| File                      | Role                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `docker-compose.yml`      | Base (local dev): the whole platform plus the included generated services.                                       |
| `docker-compose.dev.yml`  | Developer overlay: host port bindings on `127.0.0.1`. `make up` applies it. Not included in prod.                |
| `docker-compose.ci.yml`   | CI overlay: exposes redis on 6379 for clean runners via `COMPOSE_FILE=docker-compose.yml:docker-compose.ci.yml`. |
| `docker-compose.prod.yml` | Prod overlay: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d`.                           |

The prod overlay adds Traefik's 443 binding, mounts `infra/traefik/traefik.prod.yml` over the
base Traefik config, persists certificates in `acme-data`, requires `ACME_EMAIL`, and sets restart
policies and memory limits. It never publishes data or infrastructure ports, because those bindings
live only in the developer overlay. Compose merges lists by appending, so the prod file adds to the
base rather than removing from it.

## MLflow (experiment tracking)

The `mlflow` service stores runs in its own `mlflow` database on the Postgres service and keeps
artifacts in the `mlflow_artifacts` volume. Its UI and API are at `http://127.0.0.1:5001` in the
developer profile. The `mlflow` database is created by `infra/docker/postgres-init.sql` on a fresh
Postgres volume. An existing cluster needs it created once:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec postgres \
  sh -c 'psql -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE mlflow"'
```

Verify the service with `curl -s http://127.0.0.1:5001/health` (returns `OK`) and by creating an
experiment through the REST API at `/api/2.0/mlflow/experiments/create`.

Generated services join the base file through its
`include:` list: `make new-service name=<svc>` appends `services/<svc>/compose.yml`, so
a generated service never needs a hand-edited root compose.

## Daily commands

```bash
make up       # docker compose up -d (whole stack)
make ps       # service status and health
make logs     # tail stack logs
make down     # docker compose down
make metrics  # Prometheus/Grafana URLs of the running stack
```

## Images

Every infrastructure image is pinned to a tag and digest in the compose files
(`traefik:v3.8.1@sha256:...` and friends); the compose file is authoritative for
versions. Keep the pinning policy when changing one: [Application security](SECURITY.md)
requires tag + digest pins.

Python services never get their own Dockerfile: `infra/docker/python-service.Dockerfile`
is shared and parameterised by build args —

- `SERVICE`: the workspace package and `services/<SERVICE>` directory,
- `APP_FACTORY`: the uvicorn factory target (`<pkg>.main:create_app`),
- `PRE_START`: an optional idempotent step run before uvicorn (e.g. Alembic migrations).

The runtime stage is `python:3.12.16-slim`, runs as a non-root user (uid 10001),
exposes 8000, and tunes uvicorn through `UVICORN_WORKERS`,
`UVICORN_LIMIT_CONCURRENCY` and `UVICORN_GRACEFUL_SHUTDOWN_S`. Dependencies install
with `uv sync --frozen`, falling back to a resolving sync when the lock predates a
freshly rendered service. The ui-app builds from `frontend/ui-app/Dockerfile` and
carries a `develop.watch` rebuild for frontend sources.

## Changing a configuration

- **Environment values:** `.env` (a copy of `.env.example`); every value has a compose
  default. See [Secrets and passwords](SECRETS.md) and
  [Configuration](CONFIGURATION.md).
- **Config mounted read-only from `infra/`** (Traefik static config, Loki, Prometheus
  rules and targets, Grafana provisioning, `postgres-init.sql`): edit the file, then
  recreate the owning container — a mount change is not hot-reloaded.
- **Compose structure** (services, networks, volumes, limits): edit the file and run
  `make up`; Compose recreates what changed.
- **Migrations before start:** set `PRE_START` in the service's compose environment
  ([Tutorial](TUTORIAL_FIRST_SERVICE.md)).

## Volumes, health and limits

Named volumes persist Postgres (`postgres_data`), NATS (`nats_data`), Loki
(`loki_data`) and Grafana (`grafana_data`); the prod overlay adds `acme-data`.
`postgres-init.sql` runs only on the first initialisation of an empty volume.

Every service except Loki carries a Compose healthcheck — Loki 3.7.11 is distroless
(no shell), so its readiness is the `/ready` endpoint ([Troubleshooting](TROUBLESHOOTING.md)).
Memory limits under `deploy.resources.limits` are measured ceilings, not guesses: the
baselines and verdicts live in [memory-baseline](../perf/memory-baseline.md) — inspect
them before raising a limit.
