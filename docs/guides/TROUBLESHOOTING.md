# Troubleshooting

## Stack won't come up

```bash
make ps                          # which service is unhealthy?
docker compose logs <svc>        # why?
docker compose down && make up   # clean restart
```

## Port conflicts

The compose file already works around one host conflict:

- **6379** is held by a host redis-server → the redis container is **internal
  only** (services reach it at `redis:6379` on the network).

If another port is taken, edit `docker-compose.yml` and `make up` again. Full port and routing reference: [Networking](NETWORKING.md).

## OpenBao sealed / secrets missing

OpenBao runs in dev mode (in-memory). After any restart, re-run:

```bash
./scripts/openbao-init.sh
```

Full secret lifecycle — create, rotate, update: [Secrets and passwords](SECRETS.md).

## Database migrations

```bash
cd services/demo   # a generated service with the db feature
DATABASE_URL=postgresql+asyncpg://... uv run alembic upgrade head
```

If a migration fails midway, check `alembic current` and `alembic history`,
then `alembic downgrade` to a clean revision before retrying. See
[MIGRATION.md](MIGRATION.md).

## Service unhealthy

```bash
docker compose logs demo            # application logs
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

## Registration drift

`python3 scripts/sync_services.py --check` and `python3 scripts/sync_agent_files.py
--check` fail when generated artifacts drift from their source: the pyproject
service block, the typed-client list, the Prometheus file_sd targets, or the
AGENTS.md router table versus `ROUTER_ROWS`. Fix by regenerating, never by
hand-editing the generated section:

```bash
python3 scripts/sync_services.py --write
python3 scripts/sync_agent_files.py --write
```

Then re-run the `--check` forms; both must print their ok line. A drift found in
review means the generator was edited without re-syncing — regenerate in the same
commit as the source change.

## Template canary

`make template-canary` renders an all-features throwaway service in a temp tree
and runs the battery over it. A failure here is a generator defect, not a
worktree problem: read the canary log first (it names the failing stage), then
reproduce locally with `make new-service name=dbg features=db,cache,queue,worker,agent`
and bisect the feature fragment that broke. Never fix a canary failure by editing
the rendered throwaway tree — it is regenerated on every run.

## Duplication

The duplication gate (`pnpm exec jscpd --config .jscpd.json`, the `dup` stage of
the battery) fails on copy-pasted logic above the threshold in `.jscpd.json`. The
fix is extraction, not suppression: move the shared logic into the owning lib per
[EXTENDING.md](EXTENDING.md) and point both callers at it. Measured baselines live
in `docs/quality/duplication-baseline.md`; a finding that cannot be extracted is
a design discussion for the bead, with the measurement attached.

## Import contracts

`uv run lint-imports` enforces the architecture layers: shared libs never import
services, and services are independent of each other. A failure names the
forbidden import pair — fix it by moving the shared code into a lib (or injecting
the dependency), not by loosening the contract in `pyproject.toml`. The contracts
are part of the platform guarantee; a waiver here is a defect ticket, not a fix.

## Runtime

A generated service that returns 503 problem details is degrading loudly, not
broken silently: the detail names the missing resource (cache refusal, drained
instance, unreachable dependency). Read `docker compose logs <svc>` and the
readiness endpoint first; a drained instance answers 503 while shutting down, so
check drain state before restarting. Memory is bounded per class by compose limits
— an OOM kill means the bound, not the app, did its job: inspect the bounded
collections audit (`docs/perf/bounded-memory-audit.md`) before raising a limit.
