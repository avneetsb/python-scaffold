---
name: change-infrastructure
description: Change compose, Traefik, OpenBao, Prometheus, Grafana or Loki configuration. Use when asked to "add a service to compose", "change a Traefik route", "add an alert rule", "edit the Grafana dashboard", "rotate an OpenBao secret", or anything touching platform infrastructure.
---

# Change platform infrastructure

## When to use

A change touches platform infrastructure rather than application code: docker-compose services,
Traefik routing, OpenBao secrets, Prometheus scrapes and alert rules, Grafana dashboards, Loki
logging. Trigger phrases include "add X to compose", "route Y through Traefik", "alert when Z",
"dashboard for W", and "rotate the OpenBao key".

## Clarify

Ask once, with a recommended default: which component changes (compose, Traefik, OpenBao,
Prometheus, Grafana, Loki) and whether the change adds a component or alters an existing one.
Adding a component is the expensive path: it must survive the one-component-per-function rule
(docs/architecture/ARCHITECTURE.md) and carry an ADR (docs/adr/ADR_TEMPLATE.md).

## Steps

1. Check the one-component-per-function rule in docs/architecture/ARCHITECTURE.md before adding
   anything. If the change would introduce a second database, cache, queue, gateway, secrets
   store or logging stack, stop and record the reasoning in an ADR instead.
2. For a new component, write the ADR under `docs/adr/` from docs/adr/ADR_TEMPLATE.md first, and
   link it from the relevant guide. Never stand up infrastructure without its decision record.
3. Keep memory limits and healthchecks on every service: compare the edited compose file against
   docs/perf/bounded-memory-audit.md and the surrounding service definitions, and do not drop
   either protection while editing.
4. Validate the configuration without starting the stack: `docker compose config` must render the
   whole stack cleanly.
5. Run the rules tests: `uv run pytest tests/test_compose_scalable.py tests/test_prod_compose.py -q`.
6. Link guides instead of repeating them, and name only commands that exist in the repo.

## Gates

- `docker compose config` renders the full stack without error.
- `uv run pytest tests/test_compose_scalable.py tests/test_prod_compose.py -q` passes.
- `python3 scripts/check_skills.py` passes if this skill changed.
- `make verify` passes when the change touches committed configuration.

## Done when

The configuration renders, the rules tests pass, memory limits and healthchecks survive the edit,
any new component has an ADR, and the commit names the component and the file it changed.
