# Roadmap

python-scaffold is a **scaffold**: it proves the full pattern stack end to end
so every future service can be spawned from a proven shape. The roadmap is
about deepening that proof, not about shipping a product.

## Shipped (v0.1.0)

- [x] Enforced repo structure, tech stack, and architecture rules (docs-first).
- [x] Shared Python helper libraries with enforced connection pooling.
- [x] Example microservices proving the full stack end to end; harvested into
      `libs/` and the generator, then removed (P8 — see CHANGELOG history).
- [x] Service generator (`make new-service`): FastAPI + PostgreSQL/TimescaleDB + Redis + NATS JetStream + Loki, Alembic migrations and tests; feature
      fragments db/cache/queue/worker/agent.
- [x] `design-system`: tokens, primitives, 209-component catalog, Storybook.
- [x] `ui-app`: React + Vite + Tailwind SPA consuming the design system.
- [x] Docker Compose stack behind Traefik; OpenBao, Loki + Grafana, Prometheus.
- [x] Full documentation suite and beads task ledger.
- [x] Agent lifecycle configuration (pi, codex, claude, antigravity, copilot).

## Near term

- [x] CI pipeline (lint, format-check, test, build) wired in `.github/workflows`.
- [ ] Grafana dashboards provisioned as code for generated services.
- [x] Reusability proven: the template canary renders an all-features service
      and runs the battery over it (`make template-canary`).
- [ ] Performance and accuracy baselines recorded per task.

## Ideas / not committed

- [x] Single-user API-key authentication (`libs/scaffold-auth`, ADR-0011).
- [ ] Multi-tenant authentication and authorization (out of scope by design).
- [ ] Kubernetes manifests (currently Docker Compose only, by design).
- [ ] Contract testing between services.
- [ ] Automated dependency and license auditing.

## How to influence the roadmap

Open an issue using the [issue template](.github/ISSUE_TEMPLATE.md), or start a
discussion. Substantial changes should be proposed as an
[RFC](docs/rfc/RFC.md) and, if architectural, an [ADR](docs/adr/ADR.md).
