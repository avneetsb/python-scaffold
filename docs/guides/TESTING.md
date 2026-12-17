# Testing

## Python

```bash
uv run pytest -q                          # all Python tests
uv run pytest services/<name> -q         # one generated service
uv run pytest libs/scaffold-cache -q      # one lib
```

- Config: root `pyproject.toml` → `[tool.pytest.ini_options]` (asyncio auto
  mode, testpaths tests/libs/services).
- Unit tests use fakes/mocks (no live infra). Integration tests are opt-in via
  `RUN_INTEGRATION=1` and hit the live compose stack.
- Coverage: `uv run pytest --cov` (pytest-cov installed).

## Frontend

```bash
pnpm --filter @scaffold/ui-app test        # vitest
```

- Vitest + @testing-library/react; jsdom environment.
- The design-system catalog is verified by its Storybook build (every component
  has a story).

## Load testing (opt-in)

`scripts/load-test.sh` runs a Locust profile (`tests/load/locustfile_<PROFILE>.py`,
default `canary`) against the live stack through Traefik. The shipped canary profile
targets `LOAD_SERVICE` (default `canary-svc`, the name `scripts/template_canary.sh`
renders): keyset list, idempotent create, ping and the runs API (`POST /runs`
creating the keyless reference workflow, `GET /runs` listing pages); the health
precheck probes `/<service>/health/live` (override with `LOAD_HEALTH_PATH`). Only
the ping budget is committed; measured list/create/runs budgets land with
scaffold-7xi.3.3.
Prerequisite: `make up` with a generated service deployed and healthy.

```bash
make load-test                                   # default: 10 users, 5/s spawn, 60s
LOAD_USERS=50 LOAD_DURATION=300s make load-test  # heavier profile
```

Every run writes nearest-rank p50/p95/p99/max/count per endpoint plus an
aggregate to `~/.agents/verification/load/<UTC timestamp>/` (`report.json` +
`summary.md`). Locust is resolved by the runner itself (`uv run --with locust` in
`scripts/load-test.sh`), so normal `uv sync` workflows are unaffected. Request
failures surface in locust's own console table — the reporter measures latency,
not correctness.

## What to test

Every task carries logging, edge-case handling, graceful error handling, and a
performance/accuracy review (architecture rule 10). Test:

- Happy path + edge cases (empty, missing, invalid).
- Error paths (404/409/422/503/500 JSON bodies).
- Pooling limits are asserted (architecture rule 4).

## CI

See [CI_CD_SETUP.md](CI_CD_SETUP.md).
