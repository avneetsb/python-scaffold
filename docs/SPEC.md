# Specification

What python-scaffold is, and the contract it proves.

## Purpose

A **domain-agnostic, microservice-based platform scaffold**: a Python monorepo
A **domain-agnostic, microservice-based platform scaffold**: a Python monorepo
built docs-first and tracked in beads, proving the full pattern stack end to
end through shared libs (`libs/`), a generator that renders complete
microservices from `templates/service`, and a React/TypeScript UI backed by a
complete design system.

## Boundaries

- **In scope:** the scaffold, infra, shared libs, the service generator,
  UI + design system, beads ledger, agent configs, docs suite, quality gates.
- **Out of scope:** multi-tenant authentication/authorization, Kubernetes/Helm,
  real models or datasets, multi-host deployment beyond single-host Docker Compose
  (ADR-0011), non-open-source tools.

## Fixed stack (one component per function)

| Function         | Component                                |
| ---------------- | ---------------------------------------- |
| API framework    | FastAPI                                  |
| ORM + migrations | SQLAlchemy + Alembic                     |
| Database         | PostgreSQL + TimescaleDB                 |
| Cache            | Redis                                    |
| Queue (events)   | NATS JetStream                           |
| Ingress / egress | Traefik                                  |
| Secrets          | OpenBao                                  |
| Async logging    | Grafana Loki + Grafana                   |
| UI               | React + TypeScript + Vite + Tailwind CSS |
| Task ledger      | beads CLI (`bd`)                         |

There is exactly **one** of each. A second database, cache, queue, gateway,
secrets store, or logging stack is a defect.

## Success criteria

- `docker compose up` brings up the whole stack locally, and a generated
  service (`make new-service name=<x>`) runs end to end (API → DB via
  migrations → Redis cache → NATS JetStream producer/consumer → Loki logs),
  reachable through Traefik.
- Every API is OpenAPI-compliant; every task has logging, edge-case handling,
  graceful error handling, and a performance/accuracy review.
- Linters, formatters, and tests pass for every component.
- The design system covers every enumerated component with Storybook docs.
- The full documentation suite exists.

See [ARCHITECTURE.md](architecture/ARCHITECTURE.md) for the enforced rules and
[TECH_STACK.md](architecture/TECH_STACK.md) for rationale.
