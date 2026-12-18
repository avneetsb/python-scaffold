# Documentation hub

The enforced documentation suite for python-scaffold. Start at the project
[README](../README.md); this page indexes everything under `docs/`, grouped by
area. Every file below is linked from here, and this page is linked from the
README.

## Reference

- [Spec](SPEC.md): functional specification of the scaffolded capabilities.
- [API](API.md): the example service's API surface.
- [Configuration](guides/CONFIGURATION.md): environment and configuration contracts.
- [Quality review](QUALITY_REVIEW.md): measured gate results and the per-component review.

- [Adherence eval](quality/adherence-eval.md): whether harness sessions open the routed
  skill and execute its gate, with run transcripts.

## Architecture

- [Architecture overview](architecture/ARCHITECTURE.md): system topology, request paths, enforced rules.
- [Repository structure](architecture/REPO_STRUCTURE.md): the enforced directory tree.
- [Technology stack](architecture/TECH_STACK.md): the fixed component-per-function stack and rationale.
- [Spike: agent memory](architecture/spikes/agent-memory.md): exploratory research on agent memory.
- [Agent security threat model](architecture/AGENT_SECURITY.md): threats, controls and residual risks for the agent runtime.
- [Agent harnesses](guides/AGENT_HARNESSES.md): where each agent tool reads its instructions and skills, with sources and open gaps.
- [Bounded-memory audit](perf/bounded-memory-audit.md): every long-lived collection in libs and the bound enforcing it.
- [Memory baseline](perf/memory-baseline.md): bare-app RSS, proposed container limits and the allocator verdict.
- [Middleware benchmark](perf/middleware-bench.md): BaseHTTPMiddleware against pure ASGI, before and after conversion.
- [mypy strict baseline](quality/mypy-strict-baseline.md): strict-mode error counts per lib that size the strict-mode bead.
- [Duplication baseline](quality/duplication-baseline.md): measured jscpd duplication and the threshold the dup gate enforces.

## Guides

Build and develop:

- [Build your first service](guides/TUTORIAL_FIRST_SERVICE.md): checkout to a running generated service with tests, logs and metrics.
- [Development](guides/DEVELOPMENT.md): daily loop, quality gates, and the verify battery.
- [Observability](guides/OBSERVABILITY.md): emitted metrics, dashboards, alert rules, logs, and correlation tracing.
- [Performance tuning](guides/PERFORMANCE_TUNING.md): pools, async posture, caching, keyset lists, load-test budgets and memory limits.
- [Agent workflows](guides/AGENT_WORKFLOWS.md): step chains with retries and budgets, approvals, the runs API, fake-mode tests and evals.
- [Frontend](guides/FRONTEND.md): the ui-app shell, design-system components, typed clients, problem-details errors, accessibility and the bundle budget.
- [Installation](guides/INSTALLATION.md): prerequisites, setup, and the cold-build walkthrough.
- [Extending](guides/EXTENDING.md): add shared libs, services, and frontend packages.
- [Application security](guides/SECURITY.md): API-key auth, secrets via OpenBao, input validation, the SSRF guard, headers, and supply-chain checks.
- [Adding new features](guides/ADDING_NEW_FEATURES.md): beads-tracked feature workflow.
- [Coding standards](guides/CODING_STANDARDS.md): code-level rules every component follows.
- [Style guide](guides/STYLE_GUIDE.md): prose and documentation style.
- [Testing](guides/TESTING.md): unit vs integration strategy and gates.
- [Migration](guides/MIGRATION.md): schema and data migration procedure.
- [Glossary](guides/GLOSSARY.md): domain and platform vocabulary.
- [SDLC](guides/SDLC.md): plan, implement, verify, review, record stages.
- [Workflows](guides/WORKFLOWS.md): the request-router twin — which skill answers which class of request.
- [Error handling](guides/ERROR_HANDLING.md): taxonomy, problem details, retries, degradation and logging rules.
- [API design](guides/API_DESIGN.md): the HTTP contract every service follows — problems, lists, idempotency, validation.

Operate:

- [Usage](guides/USAGE.md): run the example service end to end.
- [User guide](guides/USAGE.md): operating the stack day to day.
- [Troubleshooting](guides/TROUBLESHOOTING.md): common install and runtime failures with fixes.
- [CI/CD setup](guides/CI_CD_SETUP.md): pipeline jobs, branch protection, dependabot, audits.
- [Git workflow](guides/GIT_WORKFLOW.md): branches, conventional commits, and the PR flow.
- [Release process](guides/RELEASE_PROCESS.md): versioning and release steps.
- [Agent operating model](guides/AGENT_OPERATING_MODEL.md): how agents claim, change, prove and record work.
- [Definition of Done catalog](guides/DEFINITION_OF_DONE.md): the proof required for each change type.
- [Agentic architecture](architecture/AGENTIC_ARCHITECTURE.md): runs, steps, events, budgets and streaming invariants.
- [Design-system freeze and tiers](design-system/FREEZE.md): what runs per push and what runs nightly.
- [API key rotation](guides/API_KEY_ROTATION.md): create, rotate and revoke the single-user API key.
- [Secrets and passwords](guides/SECRETS.md): create, rotate and update credentials —
  environment surface, OpenBao KV v2, and the fail-closed overlay.
- [Docker configurations](guides/DOCKER.md): the three compose files, pinned images,
  the shared service image recipe, volumes and limits.
- [Ports, ingress and egress](guides/NETWORKING.md): published ports, Traefik routers
  by label, service egress and production TLS.
- [Logging](guides/LOGGING.md): structured records, Loki shipping, and tracing a
  request by correlation id.
- [Events and queues](guides/EVENTS_QUEUES.md): NATS JetStream streams, at-least-once
  consumers, dead letters and workers.
- [Docs audit](DOCS_AUDIT.md): keep, merge or delete verdict and evidence for every document.
- [From idea to product](guides/IDEA_TO_PRODUCT.md): the agent flow and its single human touchpoint.
- [Shared libraries index](LIBS_INDEX.md): the helpers that already exist, generated from the code.

## Decisions and proposals

- [ADR index](adr/ADR.md): accepted architecture decisions; [ADR template](adr/ADR_TEMPLATE.md).
- [RFC process](rfc/RFC.md): proposal flow for stack and rule changes; [RFC template](rfc/RFC_TEMPLATE.md).

## Knowledge base

## Specs

- [Specs directory](specs/README.md): accepted specs, one file per slug.

## Templates

- [Spec template](templates/SPEC_TEMPLATE.md): the canonical shape for a product idea.
- [Bead template](templates/BEAD_TEMPLATE.md): issue shape for beads-tracked work.

[Back to the project README](../README.md)

## Project policies

- [Contributing](../CONTRIBUTING.md): how to propose and review changes.
- [Security policy](../SECURITY.md): how to report a vulnerability privately.
