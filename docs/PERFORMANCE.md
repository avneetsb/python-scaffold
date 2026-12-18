# Performance baseline

Measured numbers behind the budgets in `tests/load/budgets.json` (scaffold-ogp.5.3.6).
Each row comes from a real Locust run. Latency is per endpoint, in milliseconds.

## Canary profile (current baseline)

Measured 2026-12-18 against a freshly rendered all-feature canary service, 10 users,
60 s, behind Traefik. The budgets in `tests/load/budgets.json` are this run's p95
times 1.5, rounded up to 10 ms; `make load-test PROFILE=canary` re-measures and
enforces them through `tests/load/budget.py`.

Artifact: `/Users/avbindra/.agents/verification/load/20261218T054018Z/`
(`report.json`, `summary.md`, `stats_stats.csv`).

- host: http://localhost
- duration: 59.9s

| Endpoint                      | Count | Avg ms | p50 ms | p95 ms | p99 ms | Max ms |
| ----------------------------- | ----- | ------ | ------ | ------ | ------ | ------ |
| GET /canary-svc/items         | 741   | 2.8    | 2.6    | 4.7    | 6.5    | 18.3   |
| GET /canary-svc/ping          | 261   | 2.1    | 2.0    | 3.3    | 4.2    | 4.5    |
| GET /canary-svc/runs          | 249   | 6.0    | 6.1    | 9.1    | 10.9   | 23.4   |
| POST /canary-svc/items#create | 466   | 3.1    | 2.8    | 5.0    | 7.4    | 18.5   |
| POST /canary-svc/runs#create  | 230   | 8.3    | 8.4    | 12.5   | 14.6   | 16.9   |

## Workflow profile (historical, pre-harvest)

Measured 2026-12-12 against the run-API service then under `services/`; that
service and its load profile were removed with the sample harvest (P8). Kept as
the latency baseline for the generated-service shape.

Run: 10 users, 60 s, local compose stack behind Traefik, `LLM_MODE=fake`.
Note on timestamps: the artifact directory is stamped when the run starts; the report header is stamped when the test stops, so the two
differ by the run length. Run parameters: `LOAD_USERS` defaults to 10 and `LOAD_DURATION` to 60s in `scripts/load-test.sh`; `LLM_MODE: fake`
is set for the API and the worker in the service's compose environment.

Artifact: `/Users/avbindra/.agents/verification/load/20261212T020738Z/` (`report.json`, `summary.md`).

- host: http://localhost
- duration: 59.9s

The pre-harvest table is superseded by the canary baseline above; its raw
artifact remains at `/Users/avbindra/.agents/verification/load/20261212T020738Z/`.

## What the numbers say

- Every canary route stays at or under 12.5 ms p95 under 10 users; the keyset-paged
  runs list (scaffold-7xi.3.1) removed the pre-harvest 3.5 s outlier entirely.
- Budgets are committed in `tests/load/budgets.json` (p95 x 1.5, rounded up to 10 ms)
  and enforced on every `make load-test PROFILE=canary` run by `tests/load/budget.py`.
- The pre-harvest run remains the shape reference for pagination work, not a budget
  source.

## Availability SLO (scaffold-7xi.5.9)

Target: **99.5% availability per month per service** (error budget 0.005 of monthly requests),
measured from the `http_requests_total` 5xx ratio keyed by the `service` label that file_sd target
metadata provides. Burn-rate recording rules (`infra/prometheus/rules.yml`, group `slo-budget`)
compute per-service budget burn over 5m/1h/6h windows; `SloBurnRateFast` pages at burn > 14.4 in
both the 1h and 5m windows (2% of budget in one hour), `SloBurnRateSlow` tickets at burn > 6 in
both the 6h and 1h windows (5% of budget in six hours). Zero-traffic services yield no results
rather than false alerts.

## Scale-out evidence: two service replicas

Clean two-replica run: 2026-12-18, rendered all-feature canary service brought up
with `--scale canary-svc=2 --wait` (project `scaffold-scale`), both replicas
`running healthy` before and after the run, 60 s / 10 users behind Traefik, zero
failed requests (`stats_failures.csv` header-only). The service compose template no
longer pins `container_name`, so replicas get unique compose-prefixed names and the
scale command never recreates them (scaffold-7xi.3.11; regression test
`test_service_template_has_no_container_name`). Artifact:
`/Users/avbindra/.agents/verification/load/20261218T054839Z/` (`report.json`,
`summary.md`, `stats_stats.csv`).

| Endpoint                      | Count | Avg ms | p50 ms | p95 ms | p99 ms | Max ms |
| ----------------------------- | ----- | ------ | ------ | ------ | ------ | ------ |
| GET /canary-svc/items         | 726   | 2.5    | 2.1    | 4.0    | 4.6    | 36.3   |
| GET /canary-svc/ping          | 219   | 2.1    | 1.8    | 3.3    | 4.6    | 12.9   |
| GET /canary-svc/runs          | 259   | 5.9    | 4.8    | 9.0    | 14.4   | 62.9   |
| POST /canary-svc/items#create | 522   | 3.2    | 2.8    | 4.9    | 8.6    | 38.6   |
| POST /canary-svc/runs#create  | 221   | 8.3    | 7.4    | 12.9   | 22.5   | 25.2   |

The pre-harvest two-replica run (sample service, recreate outage window) is
superseded by the run above; its raw artifact remains at
`/Users/avbindra/.agents/verification/load/20261211T223210Z/`.
