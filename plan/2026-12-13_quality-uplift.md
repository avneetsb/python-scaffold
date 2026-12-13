# Plan: a service-less scaffold that generates robust, non-repetitive services, with agent-ready docs

- **Date:** 2026-12-13 (v3)
  - v1: quality uplift.
  - v2: no shipped services.
  - v3: agent-ready documentation and request routing.
- **Program label:** `quality-uplift`
- **Root epic:** `scaffold-7xi`. 139 beads in total: 1 root, 11 phase epics, 117 current leaves (one
  of them deferred) and 10 superseded leaves, with 309 hard edges.
- **Ledger:** `plan/2026-12-13_quality-uplift-beads-ledger.md`
- **Spec / reconciler:** `plan/2026-12-13_quality-uplift-beads-spec.py` (`--check`, `--reconcile`,
  `--ledger`). Reconciling is idempotent: existing keys are updated in place, new keys are created,
  superseded keys are closed, and the ids JSON is written after every bd write.
- **A2 evidence:** `plan/evidence-2026-12-13-quality-uplift-dod-prefail.tsv`. Every current verifier
  fails on today's tree.

## 0. Owner requests

1. **v1:** improve the performance, testability, modularity, scalability, architecture, error
   handling, logging, observability and memory overhead of applications built autonomously from the
   scaffold.
2. **v2:** remove the sample services, because the scaffold ships no service and should make
   creating services fast and best-practice. Agent-written code must be robust, performant,
   modular, extensible, non-repetitive and testable without over-engineering, and cross-service
   redundancy must be handled automatically.
3. **v3:** comprehensive, well-organised documentation for anyone building business applications
   from the repo. Any agent or harness that checks the repo out must follow the repo's guidelines
   for any request (service, application, feature, bug, improvement, change) without the user
   knowing the repo's context.

## 1. Evidence

### 1a. Quality gaps in the shared code

| #   | Area          | Finding (raw reads this session)                                                                                                             |
| --- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | Performance   | The runs list is unpaginated and replays events once per run; measured p95 3488.4 ms (`docs/PERFORMANCE.md`).                                |
| E3  | Errors        | Error bodies are ad hoc `{"error","detail"}`; every `ScaffoldError` maps to 500; no `application/problem+json`.                              |
| E4  | Resilience    | `/health/ready` awaits checks one at a time with no timeout.                                                                                 |
| E5  | Logging       | `LokiHandler.emit` uses `asyncio.Queue.put_nowait` from any thread (hardening; a probe of 200 records lost none); `dropped` is not a metric. |
| E6  | Monitoring    | `prometheus.yml` has `rule_files` but no `alerting:` block; no promtool rule tests.                                                          |
| E7  | Observability | No saturation metrics (DB pool, consumer backlog, dropped logs).                                                                             |
| E8  | Performance   | `BaseHTTPMiddleware` metrics and an `@app.middleware("http")` security-headers layer; overhead unmeasured.                                   |
| E9  | Memory        | No memory limits in any compose file; no RSS baseline or soak.                                                                               |
| E10 | Caching       | No single-flight in `scaffold-cache`.                                                                                                        |
| E11 | Testability   | Ratchet only, no floor; `scaffold_core` 67.65, `scaffold_logging` 87.32, `scaffold_cache` 89.19; mypy not strict.                            |
| E12 | Generator     | `api.py.tmpl` is `/ping` only.                                                                                                               |
| E13 | Scalability   | The two-replica proof had an outage window; there is no draining readiness state.                                                            |

### 1b. Sample services and the generator

| #   | Finding                                                                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | Four samples hold 1956 Python source lines: example 681, ml 407, workflow 800, link-summarizer 68.                                                    |
| S2  | workflow-service hosts the agent runtime: run store, runs router, NATS bus, worker, metrics, fake mode, and migrations `0001`/`0002`.                 |
| S3  | ui-app pages Items, Events, Models and Runs belong to the samples; Showcase hosts the design-system acceptance; MLflow's only consumer is ml-service. |
| S4  | About 60 files outside `services/` reference the samples, including `scaffold-metrics.json` (5 references).                                           |
| S5  | Every service and the template declare each setting three times (`Settings`, `_Env`, `_SPEC`).                                                        |
| S6  | example-service `AppState` is the only DB/cache/queue wiring; the template emits none.                                                                |
| S7  | Each service's conftest defines its own fakes.                                                                                                        |
| S8  | The generated link-summarizer is in no import-linter contract and has no Prometheus job.                                                              |
| S9  | With no shipped service, nothing proves the generator's output end to end.                                                                            |

### 1c. Documentation and agent guidance

| #   | Finding                                                                                                                                                                                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | AGENTS.md is 13790 bytes. Two managed beads blocks and the GitNexus block (each asserted once by `tests/test_agent_instructions.py`) take most of it. The hand-written guide has commands, architecture and conventions but **no request routing**, and still describes the sample services and MLflow. |
| D2  | The four repo workflow skills live in `skills/` (intake, plan-from-spec, research-and-reuse, scaffold-new-work). **No harness discovers `skills/`**, and AGENTS.md never links it. Only the managed beads and gitnexus skills are in discovery directories.                                             |
| D3  | Harness discovery paths, as cited in section 1d.                                                                                                                                                                                                                                                        |
| D4  | The Claude, Codex and Cursor session hooks run `bd prime` plus `scripts/agent_context.py` (ready beads, git status, last battery result).                                                                                                                                                               |
| D5  | 18 guides of 25–109 lines each. There is no guide for API design, error handling, observability, security, agent workflows, frontend, performance tuning, or a first-service tutorial. Libs have no API pages. `llms.txt` still says "proven by one example service … MLflow".                          |
| D6  | `scripts/check_skills.py` fails a skill that names a missing make target or `scripts/` path, but checks skills only.                                                                                                                                                                                    |
| D7  | `scripts/verify_docs.py` enforces named docs (`NAMED_DOCS`), links and spec format.                                                                                                                                                                                                                     |
| D8  | markdownlint and prettier run in the battery.                                                                                                                                                                                                                                                           |

### 1d. Harness discovery (sources fetched this session)

| Harness     | Instruction file                   | Project skills                   | Source                                                                                 |
| ----------- | ---------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------- |
| pi          | `AGENTS.md` / `CLAUDE.md`          | `.agents/skills/`, `.pi/skills/` | local pi docs `skills.md` line 61, `configuration.md`                                  |
| Claude Code | `CLAUDE.md`                        | `.claude/skills/<name>/SKILL.md` | https://code.claude.com/docs/en/skills                                                 |
| Codex       | `AGENTS.md`                        | `.agents/skills/`                | https://learn.chatgpt.com/docs/customization/overview; openai/codex PR #10317 (merged) |
| Cursor      | `AGENTS.md`, `.cursor/rules/*.mdc` | —                                | https://cursor.com/cn/docs/rules                                                       |
| Copilot     | `.github/copilot-instructions.md`  | —                                | Repo file only; not verified this session                                              |
| Antigravity | Unverified                         | Unverified                       | The search was rate-limited (HTTP 429): **open gap**, owned by `s_harness`             |

Two facts in this table are not yet confirmed; `s_harness` verifies both before the sync script
depends on them:

- whether `@AGENTS.md` imports work in `CLAUDE.md`;
- whether Claude Code follows symlinked skills.

## 2. Decisions (defaults applied; owner may override at review)

| Question                          | Default                                                                                          | Basis                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Agent runtime in workflow-service | Harvest it into `libs/scaffold-agent` behind an `agent` generator feature                        | System One 0.90                                                             |
| ml-service and MLflow             | Remove both; record a re-add trigger                                                             | System One 0.97                                                             |
| ui-app                            | Keep it as the design-system showcase shell; delete the sample pages                             | System One 0.94                                                             |
| Canonical skill location          | `.agents/skills/`, copied into `.claude/skills/` by a sync script                                | Section 1d: the only directory shared by pi and Codex; Claude needs its own |
| Router source of truth            | Skill frontmatter generates the router table in AGENTS.md, WORKFLOWS.md and copilot-instructions | Prevents drift between agent-facing and human-facing copies                 |

## 3. Constraints

1. **Nothing reusable is lost.** Deletion is blocked on the harvest beads and on the template canary.
2. **No new infrastructure** without an owner decision.
3. **ADR-0010 stands.** OTel is deferred.
4. **No over-engineering.**
   - One duplication tool (jscpd).
   - Two sync scripts, each with one purpose: `sync_services.py` for service registration and
     `sync_agent_files.py` for agent-facing files.
   - No docs site generator; Markdown in the repo is the documentation.
5. **One source per fact.** Skills link guides instead of copying them. Generated sections are never
   hand-edited, and each has a `--check`.
6. **One verifier per bead**, failing today, re-run and quoted at close.

## 4. Phases

| Phase   | Epic                                              | Observable artifact                                                                                                                                                                                                                             |
| ------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0      | Decisions and measurement spikes                  | ADRs (no shipped services, API conventions, alert path); bench; memory baseline; mypy-strict count                                                                                                                                              |
| P1      | Shared service foundation and error contract      | Problem details, pagination, idempotency, readiness, declarative settings, resource container, pytest kit, queue worker                                                                                                                         |
| P8      | Harvest the samples, then remove them             | Agent runtime in `scaffold-agent`; empty `services/`; service-less compose, CI, tests, scripts and docs; showcase-only ui-app                                                                                                                   |
| P9      | Generator features and redundancy guardrails      | `features=db,cache,queue,worker,agent`; `sync_services.py`; template canary (and e2e); jscpd; ruff additions                                                                                                                                    |
| P2      | Performance and scalability                       | Paged runs list; canary budgets; single-flight; ASGI middleware (conditional); two-replica canary                                                                                                                                               |
| P3      | Logging robustness                                | Thread-safe handler; dropped-record counter; structured 5xx fields                                                                                                                                                                              |
| P4      | Observability and monitoring                      | Saturation metrics, rules tests, alerts, delivery, dashboard, SLOs; OTel deferred                                                                                                                                                               |
| P5      | Memory overhead                                   | Limits, allocator, bounded-collection audit, soak                                                                                                                                                                                               |
| P6      | Testability and agentic guardrails                | Template conventions, conventions gate, coverage floors, mypy strict, fault drill, skills                                                                                                                                                       |
| **P10** | **Agent-ready documentation and request routing** | Skills in `.agents/skills`; generated router in AGENTS.md, CLAUDE.md import, copilot and Cursor; 13 workflow skills; routing fixture; adherence eval; 12 guides, a tested tutorial, per-lib API pages, purpose-organised hub; doc command check |
| P7      | Documentation and close-out                       | ARCHITECTURE rules 17–20; QUALITY_REVIEW; full battery                                                                                                                                                                                          |

**Dependency spine:** decisions, then libs, then harvest, then generator and canary, then deletion,
then skills, guides and router, then gates and the battery.

## 5. How a harness follows the repo's rules without the user knowing them

### 5a. Layers (ADR `d_docs`)

1. **AGENTS.md, the router.** Every harness reads it, or is made to read it. The hand-written part
   has a line budget and holds:
   - **Golden rules:** classify the request; open the routed `SKILL.md` before acting; clarify once
     with recommended defaults (with no human present, proceed with the defaults and record them in
     the bead); reuse libs; generate services; track in beads; verify before closing; never push or
     deploy.
   - **Routing precedence:** a new service goes to `scaffold-new-work`; a change touching `libs/`
     goes to `change-shared-lib`; otherwise the narrowest skill; unclassified or multi-class requests
     go to `intake`.
   - **The generated router table.**
2. **`.agents/skills/<name>/SKILL.md`, one procedure per request class.** Each has the required
   sections (When to use, Clarify, Steps, Gates, Done when) and trigger phrases in its description,
   so harnesses that auto-select skills pick the right one.
3. **`docs/guides`, for people.** It holds the tutorial, how-to guides, reference and explanation.
   Skills link here rather than repeating content.
4. **Harness files are generated or pointer-only:**
   - `CLAUDE.md` imports `@AGENTS.md`.
   - Copilot gets a generated router section.
   - Cursor gets a generated always-apply rule, if needed.
   - `.claude/skills` holds generated copies.
5. **Session hooks** print the router and the clarify-once rule at session start.

### 5b. Request classes and their skills

| Request                                     | Skill                               | Bead               |
| ------------------------------------------- | ----------------------------------- | ------------------ |
| Vague idea, multi-class or unclassified     | `intake` (then `plan-from-spec`)    | existing; `a_move` |
| New service or application                  | `scaffold-new-work`                 | `t_skill`          |
| New feature in a service                    | `add-feature`                       | `w_feature`        |
| Bug                                         | `fix-bug`                           | `w_bugfix`         |
| Improvement or refactor                     | `refactor`                          | `w_refactor`       |
| Slow or memory-heavy                        | `fix-performance`                   | `w_perf`           |
| Table, column or index                      | `change-data-model`                 | `w_schema`         |
| Code two services need, or a lib API change | `change-shared-lib`                 | `w_lib`            |
| LLM or multi-step workflow                  | `add-agent-workflow`                | `w_agentflow`      |
| UI screen                                   | `add-ui-screen`                     | `w_ui`             |
| Dependency                                  | `upgrade-dependency`                | `w_deps`           |
| Compose or observability infra              | `change-infrastructure`             | `w_infra`          |
| Broken or degraded stack                    | `diagnose-failure`                  | `w_incident`       |
| Docs or decision record                     | `change-docs`                       | `w_docs`           |
| Release or deploy                           | `release` (stops at the human gate) | `w_release`        |
| Reuse check (used by all)                   | `research-and-reuse`                | `t_skill`          |

### 5c. What proves it

| Check                                                                                                                               | Bead               | Kind                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------ |
| `sync_agent_files.py --check`                                                                                                       | `a_sync`           | Battery                                                      |
| Skill section and trigger lint                                                                                                      | `a_skill_lint`     | Battery                                                      |
| Routing fixture: about 20 sample requests map to one skill each, with no ties                                                       | `a_route_fixture`  | Battery                                                      |
| Router cases: budget, coverage, catch-all, no sample names                                                                          | `a_agents`         | Battery                                                      |
| CLAUDE.md import                                                                                                                    | `a_claude`         | Battery                                                      |
| Every doc names only existing commands                                                                                              | `g_doc_cmds`       | Battery                                                      |
| Tutorial commands run in a canary copy                                                                                              | `dg_tutorial_test` | Battery                                                      |
| Per-lib API pages are fresh                                                                                                         | `dg_libref`        | Battery                                                      |
| **Harness adherence:** canned requests through each installed harness; transcript shows the routed SKILL.md opened and its gate run | `e_adherence`      | Spike, outside the battery; uses only configured credentials |

### 5d. Guides for people building business applications

| Guide                                | Bead                              | Required sections (each checked by its verifier)                                                     |
| ------------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `TUTORIAL_FIRST_SERVICE.md`          | `dg_tutorial`, `dg_tutorial_test` | Before you start · Generate · Data model · API · Background work · Test · Run · Observe · Next steps |
| `API_DESIGN.md`                      | `dg_api`                          | Conventions · Errors · Lists · Idempotency · Validation · Versioning · Contracts and clients         |
| `MIGRATION.md` (expanded)            | `dg_data`                         | Models · Migrations · Backfills · Zero-downtime · Queries · Testing                                  |
| `ERROR_HANDLING.md`                  | `dg_errors`                       | Taxonomy · Problem details · Retries and timeouts · Degradation · Logging                            |
| `OBSERVABILITY.md`                   | `dg_obs`                          | Metrics · Adding a metric · Dashboards · Alerts · Logs · Correlation                                 |
| `PERFORMANCE_TUNING.md`              | `dg_perf`                         | Pools · Async · Caching · Lists · Load tests · Memory                                                |
| `SECURITY.md`                        | `dg_security`                     | Authentication · Secrets · Input validation · Outbound calls · Headers · Supply chain                |
| `AGENT_WORKFLOWS.md`                 | `dg_agent`                        | Workflows · Tools · Budgets · Approvals · Runs API · Testing and evals                               |
| `FRONTEND.md`                        | `dg_frontend`                     | App shell · Components · Calling services · Errors · Accessibility · Budgets                         |
| `TESTING.md` (expanded)              | `dg_testing`                      | Test kit · Unit · Integration · Coverage · Template canary · Load and resilience                     |
| `CONFIGURATION.md` (moved to guides) | `dg_config`                       | Declaring settings · Environment · Secrets · Feature settings · Failures                             |
| `TROUBLESHOOTING.md` (expanded)      | `dg_trouble`                      | Registration drift · Template canary · Duplication · Import contracts · Runtime                      |
| `AGENT_HARNESSES.md`                 | `s_harness`                       | One cited row per harness, ending Verified or Open gap                                               |
| `WORKFLOWS.md` (generated)           | `a_sync`                          | The router table for people                                                                          |
| `docs/libs/<lib>.md` (generated)     | `dg_libref`                       | Public symbols, signatures, first docstring line                                                     |
| `docs/README.md` hub                 | `dg_hub`                          | Start here · Do a task · Reference · Understand                                                      |

Each guide is a named doc in `verify_docs.py`, linked from the hub, and passes `check_doc_refs.py`.

## 6. Code-level guardrails against repetition (v2)

| Mechanism                                      | Bead                                   |
| ---------------------------------------------- | -------------------------------------- |
| Declarative settings                           | `f_settings`, `t_template`             |
| Resource container, worker, pytest kit in libs | `f_resources`, `f_worker`, `f_testkit` |
| Generator feature flags                        | `g_features`                           |
| `sync_services.py --write/--check`             | `g_register`                           |
| Template canary in the battery                 | `g_canary`                             |
| jscpd duplication gate                         | `g_dup`                                |
| API-conventions gate                           | `t_conv_gate`                          |
| Ruff additions, strict mypy, coverage floors   | `g_ruff`, `t_strict`, `t_cov_floor`    |

## 7. Human gates

| Gate     | Beads                                                                                             | Owner supplies                                             | Unattended behaviour                                                  |
| -------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------- |
| H-decide | `d_samples`                                                                                       | Confirmation of, or overrides to, the section 2 defaults   | Defaults applied                                                      |
| H-alert  | `s_alert`, `o_deliver`                                                                            | Alertmanager approval if recommended; contact-point secret | Built and config-validated; live step OPEN                            |
| H-stack  | `s_mem`, `g_canary_compose`, `p_budget`, `p_scale`, `m_soak`, `t_fault`, `o_procmem`, `x_measure` | A running Docker host                                      | OPEN with trigger `make up`; off the `x_battery` chain                |
| H-cred   | `e_adherence`                                                                                     | Already-configured harness credentials                     | Harnesses without configured credentials are recorded as not measured |

## 8. Revision log

### v1 (advisor review 1)

- Creation became resumable.
- Every verifier was proven to fail today.
- New beads: 422 schema, draining readiness, ui-app problem details.
- Rule tests now depend on the alert-delivery spike.
- The allocator is limited to `MALLOC_ARENA_MAX`.
- The template memory default was taken off the live-stack chain.
- QUALITY_REVIEW was split into a gates bead and a measurements bead.

### v2 (owner: no shipped services; advisor review 2)

- 10 v1 leaves superseded; `o_trace` deferred.
- Harvest before deletion; deletion waits for the canary.
- The canary copies the working tree rather than HEAD.
- Migrations render into the service schema; the worker keeps its JetStream configuration.
- Registration and its check became one sync script, with no empty import-linter lists.
- Features are tested one at a time plus all together.
- jscpd ignores generator-owned files.
- The compose verifier was hardened.
- Not applied: deferring the canary measurements. The canary runs real library code.

### v3 (owner: agent-ready documentation; advisor review 3)

- P10 adds 40 leaves and 1 phase epic: 13 workflow skills, 12 guides, routing, harness wiring, doc
  gates and an adherence spike. bd went from 1020 to 1061 issues.
- Applied from the review:
  - CLAUDE.md imports AGENTS.md (`a_claude`).
  - Copilot and Cursor rule sections are generated.
  - Skills are mirrored as copies, not symlinks, until proven otherwise.
  - The ADR states that harness files are generated or pointer-only.
  - Routing gained a catch-all to `intake`, a precedence rule, a non-interactive rule and a routing
    fixture (`a_route_fixture`).
  - A live adherence eval was added (`e_adherence`).
  - Stronger skill markers.
  - The Antigravity and Copilot rows must end Verified or Open gap.
  - The AGENTS.md verifier rejects sample-service and MLflow mentions.
  - Non-critical skills and guides were lowered to P2.
- Not applied: the review's claim that three edits had not landed. A raw grep showed all three
  present: no stale `skills/` path, `a_move a_skill_lint` in `t_skill`, and `dg_tutorial_test` in
  `x_battery`.

## 9. Risks

- **Empty `services/`:** uv, pytest and import-linter must accept it (`r_py`).
- **Layering:** new lib-to-lib dependencies must pass import-linter.
- **Battery time:** the canary and the tutorial test add a `uv sync` each; their wall-clock is
  recorded.
- **Harness behaviour changes upstream:** `s_harness` dates every row, and `e_adherence` is the
  regression signal.
- **Skill overlap:** the routing fixture fails on ties; descriptions are tightened until each sample
  routes uniquely.
- **Doc volume versus freshness:**
  - Every guide is a named doc with required sections.
  - `check_doc_refs.py` rejects dead commands.
  - Generated pages have `--check`.
  - The tutorial is executed.
