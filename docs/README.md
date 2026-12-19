# Documentation hub

The enforced documentation suite for python-scaffold. Start at the project
[README](../README.md); this page indexes everything under `docs/`, grouped by
the purpose a reader brings: getting started, doing a task, and reference /
understanding. Every file below is linked from here exactly once, and this page
is linked from the README.

## Start here

Audience: a human or agent meeting the repository for the first time, including
an agent harness routing its first request. Read in this order; the tutorial and
the first-service tutorial comes first on purpose.

- [Build your first service](guides/TUTORIAL_FIRST_SERVICE.md): checkout to a running generated service with tests, logs and metrics.
- [Installation](guides/INSTALLATION.md): prerequisites, setup, and the cold-build walkthrough.
- [From idea to product](guides/IDEA_TO_PRODUCT.md): the agent flow and its single human touchpoint.
- [SDLC](guides/SDLC.md): plan, implement, verify, review, record stages.

## Do a task

Audience: someone mid-change who needs the procedure for one kind of work. Pick
the section that matches your change.

- Build and extend: [Development](guides/DEVELOPMENT.md), [Adding new features](guides/ADDING_NEW_FEATURES.md),
  [API design](guides/API_DESIGN.md), [Extending](guides/EXTENDING.md), [Frontend](guides/FRONTEND.md).
- Change data or configuration: [Migration](guides/MIGRATION.md), [Configuration](guides/CONFIGURATION.md).
- Run and operate: [Usage](guides/USAGE.md) (run the stack end to end and day to day), [Troubleshooting](guides/TROUBLESHOOTING.md),
  [Events and queues](guides/EVENTS_QUEUES.md), [Logging](guides/LOGGING.md).
- Prove and protect: [Testing](guides/TESTING.md), [Performance tuning](guides/PERFORMANCE_TUNING.md),
  [Observability](guides/OBSERVABILITY.md), [Application security](guides/SECURITY.md),
  [API key rotation](guides/API_KEY_ROTATION.md), [Secrets and passwords](guides/SECRETS.md).
- Ship: [Git workflow](guides/GIT_WORKFLOW.md), [Release process](guides/RELEASE_PROCESS.md), [CI/CD setup](guides/CI_CD_SETUP.md).
- Know the bar: [Definition of Done catalog](guides/DEFINITION_OF_DONE.md).

## Reference and Understand

Audience: a reader looking up a contract, a measured baseline or the reason a
rule exists — humans and agents both land here when precision beats procedure.

- Contracts: [Spec](SPEC.md), [API](API.md), [Error handling](guides/ERROR_HANDLING.md), [Coding standards](guides/CODING_STANDARDS.md), [Style guide](guides/STYLE_GUIDE.md).
- Architecture and topology: [Architecture overview](architecture/ARCHITECTURE.md),
  [Repository structure](architecture/REPO_STRUCTURE.md), [Technology stack](architecture/TECH_STACK.md),
  [Agentic architecture](architecture/AGENTIC_ARCHITECTURE.md), [Agent security threat model](architecture/AGENT_SECURITY.md),
  [Spike: agent memory](architecture/spikes/agent-memory.md).
- Platform operations reference: [Docker configurations](guides/DOCKER.md),
  [Ports, ingress and egress](guides/NETWORKING.md), [Design-system freeze and tiers](design-system/FREEZE.md).
- Frontend and design system: [Color guidelines](../frontend/design-system/docs/COLOR_GUIDELINES.md),
  [Style language](../frontend/design-system/docs/STYLE_LANGUAGE.md).
- Libraries and prompts: [Summarise prompt v1](../libs/scaffold-agent/prompts/summarize/v1.md),
  the versioned prompt the shared research-and-summarize workflow renders.
- Measured baselines and reviews: [Quality review](QUALITY_REVIEW.md),
  [Bounded-memory audit](perf/bounded-memory-audit.md),
  [Memory baseline](perf/memory-baseline.md), [Middleware benchmark](perf/middleware-bench.md),
  [mypy strict baseline](quality/mypy-strict-baseline.md), [Duplication baseline](quality/duplication-baseline.md).

- Generated surface: [Shared libraries index](LIBS_INDEX.md), [Specs directory](specs/README.md).
- Governance: [ADR index](adr/ADR.md), [ADR template](adr/ADR_TEMPLATE.md), [RFC process](rfc/RFC.md), [RFC template](rfc/RFC_TEMPLATE.md), [Glossary](guides/GLOSSARY.md).
- Project policies: [Contributing](../CONTRIBUTING.md), [Security policy](../SECURITY.md).

[Back to the project README](../README.md)
