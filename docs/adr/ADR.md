# Architecture Decision Records (ADR)

This folder holds the Architecture Decision Records for python-scaffold. An
ADR captures a significant architectural decision: the context, the options
considered, the decision, and its status.

## When to write an ADR

Write an ADR when you:

- Choose or change a component of the fixed stack (one component per function).
- Deviate from [REPO_STRUCTURE.md](../architecture/REPO_STRUCTURE.md) or
  [TECH_STACK.md](../architecture/TECH_STACK.md).
- Make a decision that is expensive to reverse (schema, protocol, deployment).

Use [ADR_TEMPLATE.md](ADR_TEMPLATE.md) to draft one.

## Index

| ADR  | Title                                             | Status   |
| ---- | ------------------------------------------------- | -------- |
| 0001 | License: MIT                                      | Accepted |
| 0002 | Metrics: Prometheus + Grafana                     | Accepted |
| 0003 | Image pinning: runtime digests + exact build tags | Accepted |

## ADR-0001 — License: MIT

- **Status:** Accepted
- **Context:** The goal lists a LICENSE but not which one. The scaffold is
  open-source-only and meant to be reused and adapted.
- **Decision:** Use the **MIT License** — permissive, simple, and compatible
  with reuse. Recorded as beads decision `scaffold-xjx.11`.
- **Consequences:** Anyone may use, modify, and distribute the scaffold with
  attribution. See [LICENSE](../../LICENSE).

## ADR-0002 — Metrics: Prometheus + Grafana

- **Status:** Accepted
- **Context:** The scaffold proved logs (Loki + Grafana) but had no metrics
  function. Application development on the scaffold should get
  request-rate/latency observability without per-service boilerplate.
- **Decision:** example-service exposes `GET /metrics` via `prometheus-client`
  (request count by method/route/status, latency histogram, build info);
  `prom/prometheus:v3.17.0` scrapes it over the compose network with
  ephemeral storage; Grafana remains the single visualization surface through
  a provisioned `prometheus` datasource. Recorded as beads task `scaffold-c1m`.
- **Consequences:** One new component (Prometheus) joins the fixed stack and
  is registered in TECH_STACK.md. New services adopt the same
  `example_service.metrics` pattern. Scraping stays local-only: no long-term
  TSDB commitment.

## ADR-0003 — Image pinning: runtime digests, exact build-base tags

- **Status:** Accepted
- **Context:** The determinism goal requires any machine to reproduce the same
  environment. Inventory (2026-12-11, resolved against the live registry):
  9 compose runtime refs — 7 tag-exact, 2 floating (`redis:7-alpine`,
  `nats:2.15-alpine`); 6 Dockerfile `FROM` refs, all floating
  (`node:22-alpine` ×2, `nginx:alpine` ×2, `python:3.12-slim` ×2); plus two
  `COPY --from=ghcr.io/astral-sh/uv:0.11.31` refs (already exact). Zero
  digests. GitHub Actions were already SHA-pinned; application dependencies
  are locked via `uv.lock` / `pnpm-lock.yaml` (`--frozen` everywhere).
- **Options considered:** (A) tag-exact everywhere + dependabot freshness —
  leaves the runtime surface on mutable tags; (B) `@sha256` digests on every
  ref including build bases — strongest bit-identity but opaque refs and a
  manual refresh burden while hosted-dependabot digest output
  (dependabot-core#14071, merged 2026-02-04) is unverified on GitHub's
  rollout; (C) hybrid — digest-pin the runtime surface, keep build bases on
  exact tags.
- **Decision:** Option C. Compose runtime images pin
  `repo:exact-tag@sha256:…` — the digest governs the pull, the tag stays as
  human-readable documentation. Floating families resolved to concrete
  versions: redis 7.4.12, nats 2.15.3, node 22.24.0, nginx 1.31.11, python
  3.12.16 (each verified to exist with a matching digest via
  `docker buildx imagetools inspect`). Dockerfile bases use exact patch tags
  with no floating families remaining. Dependabot gains `docker` (four
  service/frontend directories) and `docker-compose` (root) ecosystems.
  Refresh procedure: `docker buildx imagetools inspect <repo:tag>` prints the
  current digest — update the compose ref in the same PR as any tag bump.
  Upgrade path: when hosted dependabot ships #14071-style rewrites, migrate
  build bases to digests too. A bounded-judgment evaluation over this
  inventory ranked C 0.41 / B 0.36 / A 0.24; C was chosen because it targets
  the runtime surface the reproduction goal covers while keeping build bases
  automatable. Recorded as beads task `scaffold-krm`.
- **Consequences:** Any machine pulling this stack gets bit-identical runtime
  images; residual risk is limited to exact-tag moves of build bases between
  dependabot bumps (CI rebuilds prove the lockfile-governed app layers).
  Compose refs get longer; readability is preserved by the tag beside each
  digest. Stack composition is unchanged — pinning form only.

## Process

1. Copy [ADR_TEMPLATE.md](ADR_TEMPLATE.md) to `NNNN-title.md`.
2. Draft context, options, decision, and consequences.
3. Open a pull request; maintainers review and set the status.
4. Accepted ADRs are immutable — supersede with a new ADR rather than editing.
