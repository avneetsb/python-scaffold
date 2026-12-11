# Troubleshooting

## Stack won't come up

```bash
make ps                          # which service is unhealthy?
docker compose logs <svc>        # why?
docker compose down && make up   # clean restart
```

## Port conflicts

The compose file already works around two host conflicts:

- **6379** is held by a host redis-server → the redis container is **internal
  only** (services reach it at `redis:6379` on the network).
- **5000** is held by macOS ControlCenter → mlflow publishes on host **5001**.

If another port is taken, edit `docker-compose.yml` and `make up` again.

## OpenBao sealed / secrets missing

OpenBao runs in dev mode (in-memory). After any restart, re-run:

```bash
./scripts/openbao-init.sh
```

## Database migrations

```bash
cd services/example-service
DATABASE_URL=postgresql+asyncpg://... uv run alembic upgrade head
```

If a migration fails midway, check `alembic current` and `alembic history`,
then `alembic downgrade` to a clean revision before retrying. See
[MIGRATION.md](MIGRATION.md).

## Service unhealthy

```bash
docker compose logs example-service   # application logs
docker compose logs loki              # loki is distroless — check /ready
```

Loki (3.7.11) is distroless (no shell), so it has no in-container healthcheck;
readiness is verified via its `/ready` endpoint.

## Tests fail / integration tests skipped

Integration tests are opt-in (`RUN_INTEGRATION=1`) and need the live stack.
See [TESTING.md](TESTING.md).

## Frontend build

```bash
pnpm install
pnpm --filter @scaffold/design-system build   # library first
pnpm --filter @scaffold/ui-app build          # then the SPA
```
