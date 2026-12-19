# Testing

Audience: anyone changing a lib, a generated service, the generator templates or
the platform docs. The suite is tiered: fast unit tests everywhere, opt-in
integration tests against the live stack, and render-and-run gates that prove the
generator's output behaves like a first-party service.

## Test kit

Generated services inherit one shared pytest kit instead of hand-rolled fixtures
(`libs/scaffold-service/src/scaffold_service/pytest_kit.py` for app/client/engine
fixtures, `testing.py` for the fakes). The kit gives a test an ASGI transport over
the real app, a throwaway SQLAlchemy engine and the declared fakes, so unit tests
never dial infra and integration tests reuse the same wiring against compose.

```bash
uv run pytest libs/scaffold-service -q   # the kit's own tests
```

Fakes stand in for Redis, NATS and the LLM only where a unit test must prove
branching (degradation, retries, approval gating). Anything that crosses a real
protocol boundary belongs in the integration tier below, or in a drill.

## Unit tests

```bash
uv run pytest -q                          # all Python tests
uv run pytest services/<name> -q         # one generated service
uv run pytest libs/scaffold-cache -q      # one lib
pnpm --filter @scaffold/ui-app test       # frontend (vitest)
```

- Config: root `pyproject.toml` → `[tool.pytest.ini_options]` (asyncio auto
  mode, testpaths tests/libs/services).
- Frontend runs vitest + @testing-library/react in jsdom; the design-system
  catalog is verified by its Storybook build (every component has a story).
- Unit tests use fakes/mocks (no live infra). Integration tests are opt-in via
  `RUN_INTEGRATION=1` and hit the live compose stack.

## Integration tests

Anything that needs a real broker, database or rendered container is gated behind
`RUN_INTEGRATION=1` and skips cleanly without it, so `make check` stays offline.

```bash
RUN_INTEGRATION=1 uv run pytest tests/test_metrics_process.py -q
```

That file scrapes `/canary-svc/metrics` through Traefik while the compose stack is
up; the tutorial's `<!-- tutorial: stack -->` fences run under the same gate.
Prerequisite: a rendered service deployed and healthy (`make up`, or the
template-canary scripts' own stack).

## Coverage

Coverage is gated twice: an absolute floor per lib/service class and a ratchet
against `scripts/coverage_baseline.py`'s recorded baselines, so new code cannot
ship untested and existing coverage cannot silently regress.

```bash
uv run python scripts/check_coverage.py
```

Defensive branches (dependency-down mappings, cache fallbacks) are real code:
cover them with tests that make the fake fail, never by relaxing a baseline.

## Template canary

The generator's output is verified as a service in its own right.

```bash
make template-canary           # render all-features throwaway + full gate set
make template-canary-e2e       # build its image, run it on the stack, probe, tear down
```

`scripts/template_canary.sh` renders into a throwaway tree copy and runs the
generated repo's own gates (ruff, mypy strict, pytest with its docs audit, the
openapi snapshot and the coverage floor); `--e2e` additionally boots it on
compose and probes health, idempotent create and the runs API. Raw transcripts
land in the directory `.artifacts/` (git-ignored, written by the scripts).

## Load and resilience

`scripts/load-test.sh` runs a Locust profile (`tests/load/locustfile_<PROFILE>.py`,
default `canary`) against the live stack through Traefik. The shipped canary profile
targets `LOAD_SERVICE` (default `canary-svc`, the name `scripts/template_canary.sh`
renders): keyset list, idempotent create, ping and the runs API (`POST /runs`
creating the keyless reference workflow, `GET /runs` listing pages); the health
precheck probes `/<service>/health/live` (override with `LOAD_HEALTH_PATH`).

```bash
make load-test                                   # default: 10 users, 5/s spawn, 60s
LOAD_USERS=50 LOAD_DURATION=300s make load-test  # heavier profile
```

Every run writes nearest-rank p50/p95/p99/max/count per endpoint plus an
aggregate to `.artifacts/verification/load/` (git-ignored) and the run fails when any
endpoint p95 breaches `tests/load/budgets.json` (measured p95 x 1.5, rounded up
to 10 ms). Locust is resolved by the runner itself
(`uv run --with locust` in `scripts/load-test.sh`), so normal `uv sync` workflows
are unaffected. Request failures surface in locust's own console table — the
reporter measures latency and enforces budgets, not correctness.

Resilience has two standing gates beside load:

```bash
make soak          # 30m canary load; RSS growth + limit-proximity gate
make fault-drill   # redis/nats outages: degradation and readiness assertions
```

`scripts/soak.sh` samples the service container's RSS each minute and fails when
growth after warm-up exceeds `SOAK_MAX_GROWTH` percent or final RSS exceeds a
fraction of the container limit; samples land in
the directory `.artifacts/` (git-ignored, written by the scripts). `scripts/fault_drill.sh` probes in-container
(deterministic medium) and asserts create/list degrade correctly and
`/health/ready` answers 503 while a declared dependency is down, recovering to
200 afterwards; transcripts land in the directory `.artifacts/` (git-ignored, written by the scripts).

## What to test

Every task carries logging, edge-case handling, graceful error handling, and a
performance/accuracy review (architecture rule 10). Test:

- Happy path + edge cases (empty, missing, invalid).
- Error paths (404/409/422/503/500 JSON bodies).
- Pooling limits are asserted (architecture rule 4).

## CI

See [CI_CD_SETUP.md](CI_CD_SETUP.md).
