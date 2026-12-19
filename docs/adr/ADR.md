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

| ADR  | Title                                                                                    | Status             |
| ---- | ---------------------------------------------------------------------------------------- | ------------------ |
| 0001 | License: MIT                                                                             | Accepted           |
| 0002 | Metrics: Prometheus + Grafana                                                            | Accepted           |
| 0003 | Image pinning: runtime digests + exact build tags                                        | Accepted           |
| 0004 | Authority matrix: battery as single gate source                                          | Accepted           |
| 0005 | SDLC stage map lives in a dedicated guide                                                | Accepted           |
| 0006 | Image strategy: non-root lean multi-stage runtime                                        | Accepted           |
| 0007 | LLM gateway: thin OpenAI-compatible client                                               | Accepted           |
| 0008 | Workflow engine: in-house Postgres + JetStream                                           | Accepted           |
| 0009 | Secrets: OpenBao wired via startup overlay                                               | Accepted           |
| 0010 | Observability: correlation id + run store as trace                                       | Accepted           |
| 0011 | Web deployment: single-host Compose prod + TLS + API key                                 | Accepted           |
| 0012 | Design-system catalog frozen under src/components/ui                                     | Superseded by 0014 |
| 0013 | Live eval assertions: fact containment; exact match for cassettes                        | Accepted           |
| 0014 | Design-system catalog: implement the components; supersedes 0012                         | Accepted           |
| 0016 | Design-system uplift: architecture, owner decisions D1 and D7, and supersession of scope | Proposed           |
| 0017 | API conventions: problem details, cursor pagination, idempotency keys                    | Proposed           |
| 0018 | Alert delivery path                                                                      | Proposed           |
| 0019 | Ship no services: harvest reusable code into libs and the generator                      | Proposed           |
| 0020 | Documentation and agent guidance: router, skills, guides                                 | Proposed           |
| 0021 | MLflow experiment tracking service with a PostgreSQL backend store                       | Proposed           |

## ADR-0001 — License: MIT

- **Status:** Accepted
- **Context:** The project brief lists a LICENSE but not which one. The scaffold is
  open-source-only and meant to be reused and adapted.
- **Decision:** Use the **MIT License** — permissive, simple, and compatible
  with reuse.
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
  a provisioned `prometheus` datasource.
- **Consequences:** One new component (Prometheus) joins the fixed stack and
  is registered in TECH_STACK.md. New services adopt the same
  `example_service.metrics` pattern. Scraping stays local-only: no long-term
  TSDB commitment.

## ADR-0003 — Image pinning: runtime digests, exact build-base tags

- **Status:** Accepted
- **Context:** Determinism requires any machine to reproduce the same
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
  the runtime surface the reproduction work covers while keeping build bases
  automatable.
- **Consequences:** Any machine pulling this stack gets bit-identical runtime
  images; residual risk is limited to exact-tag moves of build bases between
  dependabot bumps (CI rebuilds prove the lockfile-governed app layers).
  Compose refs get longer; readability is preserved by the tag beside each
  digest. Stack composition is unchanged — pinning form only.

## ADR-0004 — Verification authority matrix: battery as single gate source

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** owner (operator direction)

**Context:** The repo guidelines claim every rule is enforced by a named
gate, but authorities had drifted apart: yamllint, zizmor, actionlint,
shellcheck, markdownlint, pip-audit, pnpm audit, and the Storybook build
were configured or claimed yet not wired into `scripts/verify_all.sh` or
`.github/workflows/ci.yml`, and the CI header asserted a single source of
truth it did not honor. Reproducibility requires local and CI to run
identical stages so a green battery predicts a green pipeline.

**Options considered:** (A) CI-only gates — no local burden, but red CI
without local reproduction and no pre-flight path; (B) battery-only — one
command locally, but no PR enforcement and regressions reach main;
(C) battery as the single definition with CI mirroring it stage-for-stage —
one edit point, green-local ≈ green-CI, every stage independently
quotable; costs a five-job CI yaml surface plus explicit placement rules
for stages that cannot run everywhere.

**Decision:** Option C. `scripts/verify_all.sh` defines all 18 offline
stages and the CI jobs (`python`, `frontend`, `authorities`, `docs`,
`integration`) invoke the same commands; the parity table lives in
`docs/guides/SDLC.md`. Placement rules: `coverage-audit` is local-only
(it reads local harness state, which is not committed by design);
`clean-export-check.sh` stays on demand (it rebuilds every image; ~37 s
warm-cache measured); the integration tier runs behind `RUN_INTEGRATION=1`
locally and the compose-stack CI job remotely. Tool versions are pinned to
match local and CI: yamllint 1.38.0 and zizmor 1.33.1 via
`uv run --no-project --with` (PyPI latest == Homebrew, verified
2026-12-11); actionlint v1.7.12 official release binary (immutable tag,
amd64); shellcheck runner-provided (local equivalent 0.12.0, both clean);
markdownlint-cli2 a root devDependency resolved from `pnpm-lock.yaml`;
pip-audit via ephemeral `uv --with` where the exit code governs
(unpublished workspace members print "Dependency not found" by design);
pnpm audit gated at `--audit-level=high`. mypy is scoped to
`libs/*/src services/*/src`: a package-wide run collides on duplicate bare
conftest module names across service test dirs. Formatter precedence:
where prettier and a markdown/YAML linter disagree about formatting,
prettier (the CI-enforced formatter) wins, and every suppression carries
written rationale in config (e.g. the yamllint `comments` rule disabled in
`.yamllint.yaml`). Supply-chain freshness companion: dependabot cooldown
`default-days: 7` on every updater ecosystem; security updates are never
delayed by cooldown (zizmor `dependabot-cooldown` enforces the minimum).

**Consequences:** Adding or renaming a gate happens in exactly one place
and both surfaces stay honest because the parity table is audited by the
docs stage. The CI authorities job carries explicit version pins — a bump
requires re-verifying the local/CI version match and updating the comment.
Local-only and on-demand stages are not PR-blocking; their triggers are
documented in SDLC.md so nobody assumes coverage that is not there. mypy's
scope excludes test-dir conftests; whole-package typechecking would need
per-service mypy config or unique conftest names.

## ADR-0005 — SDLC stage map lives in a dedicated guide

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** owner (operator direction)

**Context:** Plan item G directed defining the five SDLC stages
(plan/implement/verify/review/record) "in `docs/QUALITY_REVIEW.md`
(extend existing)". Delivery found that QUALITY_REVIEW.md is a
point-in-time gate-results artifact for the tranche; grafting a
living process spec onto it would mix a measured record with a procedure,
and the repo layout convention places process docs under `docs/guides/`.

**Options considered:** (A) extend QUALITY_REVIEW.md as planned — matches
the plan wording, but conflates artifact and spec in a file whose value is
its dated measurements; (B) dedicated `docs/guides/SDLC.md` — matches the
docs-layout convention, gives the stage map one canonical home whose
existence is verifier-enforced; costs a recorded deviation plus
cross-links so the documents cannot drift silently.

**Decision:** Option B. `docs/guides/SDLC.md` canonically defines the five
stages with tools, artifacts, and enforcing gate each, plus the
battery↔CI parity table and closed-loop rules. It is registered as the
40th NAMED_DOC in `scripts/verify_docs.py` and cross-linked from
QUALITY_REVIEW.md (enforcement mechanisms) and DEVELOPMENT.md (quality
gates). The deviation from item G's wording is recorded in the plan's
execution log rather than edited away.

**Consequences:** Stage changes land in one file; the docs verifier fails
if SDLC.md disappears or its links break. QUALITY_REVIEW.md keeps its role
as the measured-results artifact. Future process documentation follows the
same pattern: a `docs/guides/` page registered in NAMED_DOCS.

## ADR-0006 — Container image strategy: non-root lean multi-stage runtime

- **Status:** Accepted
- **Date:** 2026-12-11
- **Deciders:** owner (operator direction)

**Context:** Pre-hardening images were single-stage, ran as root, used
floating base tags, and carried build toolchains into the runtime layer
(measured 2.11 GB for ml-service, 496 MB for example-service). The
determinism requires bit-identical rebuilds on any machine; the
security posture requires no root runtime; and the port surface must be
explicit for the compose network and Traefik routing.

**Options considered:** (A) status quo — simplest Dockerfiles, but root
runtime, mutable bases, no documented port surface, and bloated layers;
(B) fully distroless runtime for every service — smallest attack surface,
but it strips the debugging ergonomics this scaffold exists to teach and
complicates the uv-based Python flows; (C) multi-stage builds with
non-root runtimes on exact-tag slim/alpine bases, explicit EXPOSE ports,
and size treated as an observable measured per build.

**Decision:** Option C. Both Python services use
`FROM python:3.12.16-slim AS builder` → slim runtime with a dedicated
non-root account (`useradd -r -g app -u 10001 app`, `USER app`) and
`EXPOSE 8000`. Both frontend images use `FROM node:22.24.0-alpine AS
build` → `nginx:1.31.11-alpine` runtime running as `USER nginx`,
listening on the unprivileged port 8080 (`EXPOSE 8080`, matching
`nginx.conf`). Base tags are exact per ADR-0003; runtime refs in compose
carry digest pins. Measured after hardening (docker images, 2026-12-11):
example-service 307 MB, ml-service 1.1 GB, design-system 111 MB, ui-app
103 MB — the ml-service weight is the MLflow dependency of the skeleton,
accepted until a real model replaces it.

**Consequences:** Containers run as non-root on unprivileged ports;
compose healthchecks and Traefik probes are unaffected (HTTP-level).
Image size regressions become visible in every clean-export proof instead
of invisible. The ml-service footprint stays large by documented choice
(MLflow in the skeleton); shrinking it belongs to the real-model work, not
to this strategy.

## ADR-0007 — LLM gateway: thin OpenAI-compatible client

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** owner (agent-executed class R decision)

**Context:** The agentic scaffold needs one LLM access pattern for agent
workflows (chat completions, streaming, tool calls). No LLM client exists
today (`grep -rni "agent|workflow|llm"` over services/libs found no source
hits). The fixed stack allows no new infrastructure component,
so a gateway service (e.g. LiteLLM proxy) would violate the one-component
rule; the local inference endpoint (oMLX) is already OpenAI-compatible.

**Options considered:** (A) a second gateway component (LiteLLM proxy) —
provider abstraction for free, but a new always-on container, duplicate
config surface, and an extra hop; (B) vendor SDK per provider — richest
feature access, but locks the runtime to one vendor and duplicates the
transport/pooling work scaffold-http already does; (C) a thin
OpenAI-compatible client inside `libs/scaffold-agent`, configured by env.

**Decision:** Option C. One LLM access pattern: an async client on pooled
`scaffold-http` speaking the OpenAI chat-completions API against a single
endpoint configured by `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`. Local
oMLX or a cloud provider is a pure env swap — no code change, no new
component. Token usage is captured per call; streaming is SSE-parsed in the
same lib; tests run against FakeLLM cassettes so no live key is required
(human gate H2 stays opt-in).

**Consequences:** `scaffold-agent` owns the only LLM transport in the repo;
provider migrations cost an env change. Cost/rate limiting lives in the
client (concurrency + RPM/TPM), not in a gateway. If a future need arises
for multi-provider routing or key vaulting beyond env, this ADR is
superseded rather than patched. Reversible: the client is ~one module.

## ADR-0008 — Workflow engine: in-house Postgres + JetStream state machine

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** owner (agent-executed class R decision)

**Context:** Agentic workflows need durable runs: steps must survive
restarts, resume deterministically, respect budgets, and wait for human
approval. The fixed stack already provides Postgres (governed schema via
Alembic) and NATS JetStream (at-least-once, durable subjects), and the
queue lib is being hardened with backoff/DLQ/idempotency in P1
(). No workflow primitive exists today.

**Options considered:** (A) adopt Temporal — batteries included (timers,
retries, visibility UI), but a new always-on infrastructure component plus
worker SDK, violating the one-component rule and adding real operational
weight for a single-user scaffold; (B) LangGraph-style in-process graphs —
simple, but no durability across restarts and no distributed execution;
(C) in-house state machine: runs/steps/events rows in Postgres as the
durable trace, JetStream for step dispatch, idempotent steps keyed by
(run_id, step).

**Decision:** Option C, kept deliberately small (~5 modules in
`libs/scaffold-agent`: state machine, event schema, RunStore protocol,
executor, budget guard) with property tests over transition legality and
event serialization. Deterministic resume: the executor replays the event
history and skips finished steps. Human approval is a `waiting_approval`
state resolved through the store, not a timer service.

**Graduation triggers to Temporal (rewrite, not patch):** any durable timer
longer than 24h; fan-out beyond ~1k steps per run; multi-region execution;
or a requirement for cross-service saga compensation. Until one fires, the
in-house engine is the decision.

**Consequences:** No new component; durability rides the governed schema
(schema-per-service per P2). The run/event tables double as the agent trace
for observability (ADR-0010). Bespoke-engine complexity is the accepted
cost, bounded by the module cap and property tests; the triggers above make
the exit explicit instead of gradual.

## ADR-0009 — Secrets: OpenBao wired via startup overlay

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** owner (agent-executed class R decision)

**Context:** The stack lists OpenBao as the secrets component, but the
wiring is dead code: `libs/scaffold-config`'s `OpenBaoClient` has no caller
in any service (verified 2026-12-12: grep over services/*/src finds only
example-service `config.py` storing `openbao_addr`/`openbao_mount` env
fields, never invoking the client), and compose runs
`openbao/openbao:2.7.3` with `-dev` (auto-init, in-memory storage, fixed
root token) so nothing persists across restarts. Two sources of truth for
"where secrets live": env vars (real) and OpenBao (aspirational).

**Options considered:** (A) drop the OpenBao container and use `.env` /
compose `environment` only — honest about today's reality and one fewer
container, but loses the secrets-store function the stack declares and
gives prod deployment nowhere to put real credentials; (B) wire OpenBao as
an explicit startup overlay in the shared settings loader — the component
earns its place, dev stays zero-friction, prod gets a real store; (C) keep
the status quo — rejected: dead code plus an in-memory "store" is worse
than either alternative.

**Decision:** Option B. `scaffold-service`'s typed settings loader applies
an optional OpenBao overlay at startup: env first, then KV v2 secrets from
`OPENBAO_ADDR`/token override declared keys when the overlay is enabled.
Dev keeps `-dev` mode (in-memory, seeded by `scripts/openbao-init.sh`);
the prod compose override (P8) switches OpenBao to file storage with a
persisted volume. Services never call `OpenBaoClient` directly — the
overlay is the single integration point.

**Consequences:** The secrets component becomes real without changing any
service's local workflow (env still works standalone; overlay is opt-in per
service via settings). P8's prod profile inherits a persistent secrets
store instead of inventing one. Cost: one more startup step to test, and
the overlay must fail closed (missing OpenBao in prod profile = refusal to
start, not silent env fallback).

## ADR-0010 — Observability: correlation id + run store as trace

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** owner (agent-executed class R decision)

**Context:** Agent runs span HTTP requests, NATS events and LLM calls; the
question is how a user (or agent) traces "what happened in run X". The
stack already ships Prometheus/Grafana metrics and Loki logs. Distributed
tracing (OpenTelemetry + Tempo) would be a new infrastructure component and
a new instrumentation surface across every lib — heavy for a single-user
scaffold whose most important "trace" is already being written to Postgres
by the workflow engine (ADR-0008: runs/steps/events).

**Options considered:** (A) adopt OTel + Tempo now — industry-standard
traces, but a new component, SDK wiring in every service/lib, and marginal
value while the system has two services and one user; (B) correlation id +
run store as trace — a `X-Correlation-ID` contextvar propagated through
HTTP middleware, scaffold-http and NATS headers, plus structured log fields
(service, correlation_id, run_id, step_id) in Loki; the run/event tables are
the agent trace, queryable per run; (C) nothing — rejected: cross-service
debugging becomes guesswork.

**Decision:** Option B. One correlation id follows a request across services
(accepted or generated at the edge, propagated on outbound HTTP and NATS
headers, restored from message headers on consume). Logs carry the standard
field set. The durable run/event store IS the agent trace: timeline, tool
calls, token usage and outcomes are rows, not spans.

**Graduation trigger to OTel/Tempo:** a request chain that genuinely spans
more than 3 services, or a performance question that correlation-id log
joining cannot answer. Until then, no tracing component is added.

**Consequences:** P4 implements this as three small issues (contextvar +
middleware + client propagation; NATS header round-trip; log field standard

- docs). Dashboards/alerts (o_*) key off the same labels. Cost of the
  bespoke choice is low because the run store already exists by design; if
  OTel is adopted later, correlation ids map 1:1 onto trace ids.

## ADR-0011 — Web deployment: single-host Compose prod profile + Traefik TLS + API-key auth

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** owner (agent-executed class R decision; live steps gated by human gate H1)

**Context:** The scaffold declared auth and deployment out of scope, so the
agentic product could not actually be shown on the web. The owner's aim is
an idea-to-product loop that ends in a reachable URL. Constraints: one
person, one host, Compose-only, no Kubernetes, open-source tools only.

**Options considered:** (A) leave it local-only — safest, but the product
never leaves the laptop and the dogfood issue cannot demo anything; (B)
managed PaaS/containers — easy TLS, but external dependency, cost, and a
second deployment model to maintain; (C) single-host Docker Compose prod
profile: `docker-compose.prod.yml` override (no published DB/queue ports,
restart policies, resource limits), Traefik with ACME TLS via `DOMAIN` /
`ACME_EMAIL` env and an HTTP→HTTPS redirect, and single-user API-key bearer
auth (`libs/scaffold-auth`, hashed constant-time keys) protecting the
workflow API; rate limiting as a Traefik middleware in the prod profile.

**Decision:** Option C, which amends the ARCHITECTURE.md out-of-scope list
(auth → single-user API-key auth in scope; deployment → single-host Compose
prod in scope; multi-tenant auth and k8s stay out). Everything is built to
config-validation and `--dry-run`; the live steps (real cert issuance via
ACME, real host deploy over SSH) are human gate H1: the owner supplies
target host, domain, ACME email and SSH access. Until then those issues stay
open with their trigger recorded — they are not pause reasons. Recorded
defaults for unattended runs: `DOMAIN` unset (TLS router disabled),
`DEPLOY_HOST` unset (deploy script refuses without it), keys generated
locally and stored hashed.

**Consequences:** P8 delivers prod compose, TLS config, hardening
(read_only, cap_drop ALL, no-new-privileges), CORS/headers from env, the
auth lib and its wiring, rate limits, backup drill and deploy/rollback
scripts. Security posture for a single user: one hashed API key + Traefik
rate limit + TLS; explicitly not multi-tenancy. If the product ever needs
multi-user auth or multiple hosts, this ADR is superseded.

## ADR-0012 — Design-system catalog frozen; new UI only under src/components/ui

- **Status:** Accepted
- **Date:** 2026-12-12
- **Deciders:** owner (agent-executed class R decision)

**Context:** The design system ships an enumerated component catalog
(generated by `scripts/generate-components.mjs` from
`scripts/components.json`, the enumerated component list). Measured
2026-12-12: 425 files, 1.7 MB under `src/components/catalog`. Every fast
gate pays for it (Storybook build, typecheck, bundle weight) while the
agentic product needs only a handful of purpose-built UI surfaces (Runs
page, timeline, approval card, streaming output).

**Options considered:** (A) keep extending the catalog — uniform, but the
generation loop and Storybook surface grow forever and none of it is
product UI; (B) delete the catalog — reclaims weight, destroys the proven
component-pattern reference and its issue history; (C) freeze it: the
catalog is a read-only generated reference, no new catalog entries, and new
UI lives under `src/components/ui` (hand-written, product-scoped, tested
with vitest).

**Decision:** Option C — catalog freeze. Rules: (1) `src/components/catalog`
is regenerated output; never hand-edit, never add entries to
`components.json` for product features; (2) new UI components go under
`frontend/design-system/src/components/ui/` (or ui-app-local when truly
app-specific), composed from tokens/primitives/kernels; (3) the
Storybook build moves out of the fast tier to nightly (P7 `fz_policy`),
and a bundle-size budget bounds ui-app (P7 `fz_bundle`).

**Consequences:** The fast loop stops paying for 425 generated files; the
catalog remains available as documentation and a pattern source. Product UI
converges on the Runs-page components the dogfood needs. If the freeze ever
blocks a legitimate shared component, the escape hatch is `src/components/ui`
first and a superseding ADR second — not catalog growth.

## ADR-0013 — Live eval assertions: containment of required facts, exact match only for cassettes

**Status:** Accepted (follow-up)

**Context:** The live model run (`make eval-live`, local Qwen4-35B-A3B-UD-Q8_K_XL) failed
two of five cases. The cases expected `published: ["- fox\n- dog"]` exactly, but the live model
writes prose bullets with the same facts, plus a preamble. The deterministic cassette replay
produces the exact text. The exact-text assertion therefore measured wording, not the workflow.

**Options:** (A) keep exact text for live runs (the two cases stay red); (B) assert containment
of the required facts for live runs only; (C) regenerate the cassettes from the live model and review them.

**Decision:** Option B. `tests/evals/run_evals.py` (`_published_failures`) compares exactly when
`LLM_LIVE` is unset (cassette replay, deterministic). With `LLM_LIVE=1` it requires every word of
each expected line to appear as a word of the published text, case-insensitively.

**Consequences:** `make eval` stays exact and deterministic; `make eval-live` checks that the
workflow publishes the required facts without pinning the model's wording. Result on the local
model: 5/5 (`make eval-live` with `LLM_API_KEY` set; the endpoint does not check the value). A
containment check is weaker than exact text, so a live run can pass with a wrong ordering or extra
claims; a stricter live check (ordering, no extra facts) is a follow-up if the eval needs it.

## ADR-0014 — Design-system catalog: implement the components; supersede the freeze (ADR-0012)

**Status:** Accepted (owner decision A, 2026-12-12). **Current state:** tranches 2 to 6 are
implemented; nine tranche-7 placeholders remain pending an owner dependency decision (see ADR-0015).

**Context:** ADR-0012 froze the design-system catalog as a read-only generated reference. The
showcase work then showed that 209 of the 229 exported components are generated placeholder shells:
each one renders the generic `DsSurface` with a fixed label and has no behaviour. The generator
named by ADR-0012 (`scripts/generate-components.mjs`) is absent from the repository, so the shells
cannot be regenerated. The homepage now labels them "placeholder, not implemented".

**Options considered:** (A) implement the 209 components for real, superseding ADR-0012; (B) keep
the labelled placeholders; (C) remove the placeholders from the homepage. The owner chose A.

**Decision:** Implement the catalog components for real, in tranches. A component counts as
implemented only when it has its own behaviour and semantics: state, keyboard and ARIA behaviour
where the control needs it, props with typed defaults, composition from the design-system
primitives and kernels (reuse first), and a unit test. A file that only wraps `DsSurface` remains a
placeholder and is labelled as one. The hand-written catalog replaces the generated shells; the
missing generator is not reinstated. Components whose real behaviour needs a third-party dependency
(maps, PDF viewers, code and rich-text editors) need a separate owner decision on the dependency and
its licence before they are implemented.

**Consequences:** The showcase's placeholder count falls as tranches land, and the generated
`PLACEHOLDER_COMPONENTS` list is the measure of progress. The catalog is no longer a frozen
reference. The work is tracked as issues under a tranche, one group per family.

## ADR-0015 — Design-system catalog: outcome of ADR-0014; tranche 7 deferred

**Status:** Accepted (owner decision 3A, 2026-12-12). Tranche 7 stays excluded from this decision. It remains open
and needs a separate owner decision on each dependency and its licence before any of its components is
implemented. This record supersedes the status and current-state claims in ADR-0014. ADR-0014's decision text is not
edited, per the ADR process; only its status line carries a pointer to this record, and its Context describes the state before implementation began.

**Context:** ADR-0014 chose to implement the catalog for real, in tranches. The state since then:
`scripts/gen_showcase_manifest.py` reports 231 components with 9 placeholders. All nine are tranche 7
(third-party-dependent: maps, code and rich-text editors, PDF viewer, signature pads, uploaders, and two
components that need file-drop or markdown dependencies). The generator now also reports the in-scope
placeholder count: `in-scope placeholders: 0`, with the nine tranche-7 names excluded by an explicit list in
the generator. The generator `frontend/design-system/scripts/generate-components.mjs` exists (run with `pnpm generate`)
and re-exports the hand-written modules in `frontend/design-system/src/components/presets/`, so regeneration
does not overwrite them.

**Decision:**

1. Tranche 7 is deferred. Its nine components stay labelled "placeholder, not implemented" on the homepage.
   This decision's success criterion 1 excludes tranche 7. Implementing any tranche-7 component needs the owner's
   dependency and licence decision first; the operator has not yet made that decision.
2. The ADR-0014 status and current-state claims are superseded by this record.
3. No other owner exception was granted. The unrelated services (`services/workflow-service` and others), the
   `uv.lock` file, and the untracked `pyrightconfig.json` files are outside this decision and are not part of the
   design-system commit.

**Consequences:** The catalog is no longer a frozen reference, and its progress is measured by the manifest's
placeholder list. Tranches 2 to 6 are implemented with state and behaviour tests. Any future tranche-7 component
needs its own dependency decision before it is implemented.

## Process

1. Copy [ADR_TEMPLATE.md](ADR_TEMPLATE.md) to `NNNN-title.md`.
2. Draft context, options, decision, and consequences.
3. Open a pull request; maintainers review and set the status.
4. Accepted ADRs are immutable — supersede with a new ADR rather than editing.

## ADR-0016 — Design-system uplift: architecture, owner decisions D1 and D7, and supersession of scope

- **Status:** Proposed
- **Date:** 2026-12-12
- **Deciders:** owner

**Context:** The design-system catalog has 231 entries and 9 placeholders (tranche 7), measured by
`python3 scripts/gen_showcase_manifest.py --check`. Of 204 hand-written presets, 39 are 20 lines or fewer.
ADR-0014 describes tranches 2 to 6 as implemented; the presets for those tranches are thin wrappers and do not
meet the owner's bar for research, responsiveness, dark theme, or cross-browser support. The tokens have no
`prefers-color-scheme` rule and no container query. The runtime has no dependencies.
(tranche 7) is blocked on an owner dependency decision. ADR-0015 deferred tranche 7 pending that decision.

**Decision:**

1. Architecture D1 to D10, as recorded in the design-system uplift record (section 4, archived outside this repository): no
   third-party runtime dependency; layering tokens, primitives, kernels, presets, catalog; one theme system with
   light default and dark via `[data-theme="dark"]` and `prefers-color-scheme`; container-query responsiveness; a
   browser policy covering Chrome, Safari and Firefox with a documented fallback per feature; financial numerics
   by integer minor units and `Intl`; a transport-agnostic live feed; and accessibility by APG pattern.
2. Owner decision D1 (answered 2026-12-12, option a): accept `@playwright/test` as a dev-only cross-engine test
   tool in the design-system devDependencies. Runtime dependencies stay empty.
3. Owner decision D7 (answered 2026-12-12): remove all nine ADR-0015 third-party-dependent components:
   `rich-text-editors`, `code-editors`, `markdown-editors`, `pdf-viewers`, `geospatial-maps`, `choropleth-maps`,
   `signature-pads`, `file-uploaders` and `drag-and-drop-dropzones`. This supersedes ADR-0015's deferral of
   tranche 7 for these nine components.
4. This record supersedes the scope of the earlier design-system tranche. That tranche is not closed by this ADR; it is
   superseded by the issue tree for the uplift.
5. ADR-0014's decision text is not edited. Its status line carries the pointer to this record and ADR-0015.

**Consequences:** Presets are rebuilt against research records, kernels and tests (one issue per component). Nine
catalog entries are removed, which lowers the manifest count from 231 to 222 and removes the nine placeholders.
Financial modules are added as new catalog components. Each new component needs an entry in
`scripts/components.json`. Owner acceptance of this record (Proposed to Accepted) is pending; the status
changes only at owner review, per the ADR process.

## ADR-0017 — API conventions: problem details, cursor pagination, idempotency keys

- **Status:** Proposed
- **Date:** 2026-12-13
- **Deciders:** owner

**Context:** Generated services need one API contract. Measured today (2026-12-13): errors are ad hoc
`{"error","detail"}` bodies and every `ScaffoldError` maps to HTTP 500 (`libs/scaffold-service/src/scaffold_service/app.py`);
list endpoints are unpaginated, and `GET /workflows/runs` replays events once per run (p95 3488.4 ms,
`docs/PERFORMANCE.md`); a retried `POST` has no duplicate protection. Without a shared contract, each agent-built service
invents its own, which is the redundancy the scaffold must prevent. RFC 9457 obsoletes RFC 7807 and defines
`application/problem+json` (https://www.rfc-editor.org/info/rfc9457/).

**Decision:** (1) Errors are `application/problem+json` (RFC 9457) with `type`, `title`, `status`, `detail`,
`instance` and a `correlation_id` extension member. Each `ScaffoldError` subclass declares its own HTTP status
(`ServiceUnavailableError` 503, others 500). (2) Every list endpoint uses opaque keyset cursors: `limit` defaults to 50
and is bounded to 1..200, and `cursor` is base64url-encoded JSON, schema-validated; a tampered cursor returns a 400
problem. (3) A `POST` that may be retried accepts an `Idempotency-Key` header. The first response is stored for the same
key and body within the TTL; the same key with a different body returns a 422 problem. (4) Request validation errors use
the problem schema, replacing FastAPI's `HTTPValidationError` in the OpenAPI output.

**Consequences:** Positive: one contract for every generated service, enforced by the API-conventions gate over OpenAPI
(`t_conv_gate`) and by the template (`t_template`). Cost: `scaffold-service` gains problem-details and pagination helpers,
`scaffold-cache` gains `set_json_if_absent`, and the OpenAPI snapshots and typed clients regenerate (`f_snap` is
superseded by the canary check). The UI must parse problem details (`ui_err`). Options rejected: keeping ad hoc bodies
(every service diverges); offset pagination (unstable under inserts and costly on large tables); idempotency in the
database rather than the cache (adds a write to every retry path with no benefit here).

## ADR-0018 — Alert delivery path

- **Status:** Proposed
- **Date:** 2026-12-13
- **Deciders:** owner

**Context:** `infra/prometheus/prometheus.yml` declares `rule_files` but no `alerting:` block, so the three rules in
`infra/prometheus/rules.yml` (`DeadLetterDepthHigh`, `ServiceP95OverBudget`, `Http5xxRateHigh`) are evaluated and notify
nobody. The scaffold has no alert delivery path, and plan rule 1 forbids a new infrastructure component without an owner
decision. The stack already runs Grafana (`infra/grafana/provisioning/`), which provisions datasources and dashboards from
files.

**Decision:** Options compared: (A) Grafana provisioned alerting: contact points and notification policies provisioned from
files under `infra/grafana/provisioning/alerting`, evaluated by the existing Grafana instance, with no new component.
(B) Alertmanager as a new compose service: standard for Prometheus, but a new infrastructure component under plan rule 1.
(C) Status quo: alerts evaluate and notify nobody. Recommended: (A). It keeps the one-component-per-function rule and lets
the rules tests (`o_rules_test`) validate the provisioned rules. Option (B) is recorded as the owner's choice; this ADR
does not build it. Which rules move to Grafana is decided when `o_deliver` is implemented.

**Consequences:** Option (A) keeps the stack unchanged in components. Rules have one evaluation home: if they move to
Grafana, `rules-test` validates the provisioned Grafana rules rather than `rules.yml`, so no rule is evaluated twice.
The contact point's secret (webhook URL or email) is owner-supplied and comes from OpenBao or env per ADR-0009; the live
notification step stays OPEN until that secret exists (human gate H-alert). If the owner chooses (B), `o_deliver` changes
scope and a superseding ADR is required.

## ADR-0019 — Ship no services: harvest reusable code into libs and the generator

- **Status:** Proposed
- **Date:** 2026-12-13
- **Deciders:** owner

**Context:** The owner asked for a scaffold that ships no service: it should make creating services fast and
best-practice, not provide sample applications. Four sample services hold 1956 Python source lines
(`example-service` 681, `ml-service` 407, `workflow-service` 800, `link-summarizer` 68). `workflow-service` hosts the
agent runtime (run store, runs router, NATS bus, worker, metrics, fake mode), and `ml-service` is the only consumer of
the MLflow container. About 60 files outside `services/` reference the samples. Reusable code must move into `libs/` or
the generator before any sample is deleted, or the scaffold loses working code.

**Decision:** Three defaults, each recorded for owner review before the harvest starts. (1) Harvest the agent runtime into
`libs/scaffold-agent` behind an `agent` generator feature; the workflow-service host is removed. (2) Remove `ml-service` and
the MLflow container, with a re-add trigger: a generator feature when a real ML service is needed. (3) Keep `ui-app` as the
design-system showcase shell; the Items, Events, Models and Runs pages are deleted. Deletion of any sample is blocked until
its reusable code is harvested and the template canary (`g_canary`) passes.

**Consequences:** Generated services come only from `make new-service` and its features, so the gates apply from the first
commit. The harvest issues in P8 move code and its tests; the samples' Prometheus job names and dashboards change with
them, and the agent metric names stay unchanged so `DeadLetterDepthHigh` keeps working. MLflow leaves the compose file,
so any future ML work starts from a generator feature, not from a shared container. Owner overrides of the three defaults
are recorded as a superseding ADR before P8 begins.

## ADR-0020 — Documentation and agent guidance: router, skills, guides

- **Status:** Proposed
- **Date:** 2026-12-13
- **Deciders:** owner

**Context:** `AGENTS.md` (13790 bytes) carries commands, architecture and conventions but no request routing, and still
describes the sample services. The four repo workflow skills live in `skills/`, which no harness discovers. Harnesses read
different paths: pi reads `.agents/skills` and `.pi/skills`, Codex reads `.agents/skills`, and Claude Code reads
`.claude/skills` and `CLAUDE.md`, not `AGENTS.md`. The guides are thin, and several areas (API design, errors,
observability, security, agent workflows) have no guide at all. Sources are recorded in the quality-uplift plan, section 1d.

**Decision:** The guidance has four layers. (1) `AGENTS.md` is a short router: golden rules, routing precedence (a new
service goes to `scaffold-new-work`, a change touching `libs/` goes to `change-shared-lib`, otherwise the narrowest skill,
and unclassified or multi-class requests go to `intake`), and a generated router table. Its hand-written part has a line
budget, counted without the managed blocks. (2) `.agents/skills/<name>/SKILL.md` holds one procedure per request class.
(3) `docs/guides/` holds tutorials, how-to guides, reference and explanation for people. Skills link guides rather than
copying them. (4) Harness files are generated or pointer-only and never hand-edited: `CLAUDE.md` imports `@AGENTS.md`,
Copilot and Cursor receive generated sections, and `.claude/skills` holds copies made by `sync_agent_files.py`.

**Consequences:** Positive: one router and one procedure per request class; skills and generated tables cannot drift from
their sources because each has a `--check`. Cost: `scripts/sync_agent_files.py`, a routing fixture and skill-structure
checks must be built (`a_sync`, `a_route_fixture`, `a_skill_lint`). Antigravity's discovery paths are not verified; the
`s_harness` spike records them as an open gap until they are. Harness behaviour is checked by a live adherence eval
(`e_adherence`), outside the battery, because the structural checks cannot prove an agent follows the router.

## ADR-0021 — MLflow experiment tracking service with a PostgreSQL backend store

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** owner

**Context:** The stack's README and dependency metadata listed MLflow, but no compose service
defined it, and the host preflight (`scripts/doctor.py`) reserved host port 5001 for it. Experiment
tracking is needed for the model-facing services, so the claim had to become a real component or be
removed. The owner chose to add the service.

**Decision:** Add one MLflow tracking server (`mlflow` service) as the experiment-tracking component.
It uses the existing PostgreSQL cluster with its own `mlflow` database as the backend store, and a
named volume `mlflow_artifacts` for artifacts. The image is built from `infra/docker/mlflow.Dockerfile`:
the upstream MLflow image pinned by tag and digest (`v2.22.0`), plus one pinned PostgreSQL driver
(`psycopg2-binary==2.9.10`), because the upstream image has no driver. Credentials come from the
environment; the backend URI interpolates `POSTGRES_USER` and `POSTGRES_PASSWORD`. The host port is
published only in the developer overlay, bound to `127.0.0.1:5001`. The production profile does not
publish or include it. A healthcheck calls the server's `/health` endpoint.

**Alternatives considered:** (A) remove the MLflow claim from the docs and metadata: rejected, because
the owner chose to add the component. (B) a separate database cluster for MLflow: rejected, because it
adds a second database component and breaks the one-database rule. (C) the SQLite backend: rejected,
because artifacts and runs would sit in container-local files, not the platform database.

**Consequences:** The `mlflow` database is created by the Postgres init script on a fresh volume only;
existing clusters need a one-time `CREATE DATABASE mlflow` (documented in `docs/guides/DOCKER.md`). The
upstream image is an extra pinned artifact, so bumping MLflow means bumping the digest and the driver
together. MLflow 2.x has no built-in authentication, so it is reachable only on localhost in the
developer profile; exposing it requires a new ADR. Health and round-trip were verified against the live
stack (see `tests/test_mlflow_service.py`, the opt-in live test).
