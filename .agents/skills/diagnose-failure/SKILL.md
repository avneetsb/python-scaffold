---
name: diagnose-failure
description: Diagnose a failing or degraded running stack. Use when asked to "why is X failing", "the service is down", "reproduce this error", "trace request Y through the logs", "readiness is failing", or when the local compose stack misbehaves in any way.
---

# Diagnose a failure

## When to use

A running stack shows a symptom: HTTP errors, flapping readiness, queue backlog, or a crash loop.
Trigger phrases include "X is failing", "the stack is degraded", "reproduce this bug", "trace
request Y", and "errors in the dashboard". A code-level defect with no running symptom goes to the
`fix-bug` skill instead.

## Clarify

Ask once, with a recommended default: which symptom class (HTTP error, readiness or degradation,
queue backlog, crash) and whether the failure reproduces on demand. Default entry point: the
correlation id carried by the failing response.

## Steps

1. Take the correlation id from the problem-details response body (the `correlation_id` extension
   member) or from the first log line of the failing request; every hop of the request shares one
   id.
2. Query Loki for that id across services and open the service RED dashboard — `make metrics`
   prints the Prometheus and Grafana URLs of the running stack. The Correlation section of
   `docs/guides/OBSERVABILITY.md` describes both halves.
3. Check readiness detail: `GET /health/ready` names every check with its status (ok, timeout or
   error) inside a per-check budget, so a hung dependency surfaces as a timeout instead of a hang.
4. Reproduce deterministically before touching code. Offline,
   `uv run pytest libs/scaffold-service/tests/test_readiness_timeout.py -q` drives hung and failing
   dependency checks without a stack; on a live stack, stop one dependency
   (`docker compose stop <service>`), observe the symptom, then `docker compose start <service>`.
   The canary dependency fault drill (scaffold-7xi.7.11) becomes the standing reproduction when it
   lands.
5. Read the response-shape contract in docs/guides/ERROR_HANDLING.md before changing anything
   user-visible; common install and runtime failures are catalogued in
   docs/guides/TROUBLESHOOTING.md.
6. File the fix as a bug bead quoting the correlation id and the failing expression
   (`bd create --type bug`). Never patch around a failure you have not diagnosed.

## Gates

- The diagnosis cites a correlation id plus log or dashboard evidence, never a guess.
- The reproduction is deterministic: the chosen test or drill fails while the defect is present
  and passes after the fix.
- `python3 scripts/check_skills.py` passes if this skill changed.
- `make verify` passes when the diagnosis changes committed code or configuration.

## Done when

The failing component and its trigger are named with quoted evidence, a bug bead carries the
reproduction, and any fix that lands turns that reproduction green.
