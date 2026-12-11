# Plan: agentic scaffold — agent-built, agent-run microservice platform

- **Date:** 2026-12-12
- **Root epic:** `scaffold-ogp` (bd ledger, prefix `scaffold`). Source of truth = bd; this doc is a thinking artifact.
- **Tree:** 1 root + 11 phase epics + 37 feature epics + 138 leaves = 187 beads (depth 4); 178 hard `blocks` edges; 130 tasks, 7 decisions, 1 spike.
- **Ledger:** [`2026-12-12_agentic-scaffold-beads-ledger.md`](2026-12-12_agentic-scaffold-beads-ledger.md) (generated from `2026-12-12_agentic-scaffold-ids.json`).
- **Spec/creator:** `plan/2026-12-12_agentic-scaffold-beads-spec.py` (`--check` validates, `--create` already run once — do not re-run).
- **Findings it builds on:** engram #3585 (ml-service blocks event loop; queue poison redelivery), #3586 (no agentic primitive; freeze list).

## Purpose

One owner states ideas; agents do all coding. The repo must (a) give agents the runtime
primitives for agentic workflows (durable runs, LLM client, tools, streaming, budgets),
(b) make services cheap to spawn and scale, (c) carry an agent-native SDLC (intake → spec →
research/reuse → breakdown → DoD → build → accept) with hard quality gates, and (d) be
deployable to the web with auth, TLS and backups — all without new infrastructure components
(one DB, cache, queue, gateway, secrets store, logging stack stays the rule).

## Capability answer (can the repo do this today?)

| Requirement              | Today (measured)                                                                                                                            | Covered?           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Spawn a new service fast | Two hand-copied services; duplicated `_env`, `configure_logging`, Dockerfile, compose block                                                 | No → P2            |
| Agentic workflow runtime | `grep -rni "agent\|workflow\|llm"` over services/libs/docs/architecture: no source hits                                                     | No → P3            |
| Streaming to web UI      | No SSE anywhere; ui-app is 79 lines                                                                                                         | No → P3e, P7       |
| High performance         | Pools explicit, load test exists; ml-service blocks loop; consumer shares API loop; no budgets                                              | Partly → P1, P4    |
| Scale-out                | `container_name` ×12 blocks `--scale`; no scale proof; no pool-budget check                                                                 | No → F2d, F4c      |
| Autonomy / intake / DoD  | beads + SDLC.md + BEAD_TEMPLATE exist; repo-local skills = beads + gitnexus only; no spec template, no intake/research skills, no bead lint | Partly → P5        |
| Quality bar              | ruff/mypy/pytest/eslint/tsc CI green; no coverage gate, no import contracts, no contract tests, 18-stage battery with no fast tier          | Partly → P6        |
| Web exposure             | Compose local only; Traefik insecure dashboard; auth and deploy declared out of scope                                                       | No → P8 (needs H1) |
| Docs                     | 39 named docs + templates, verifier enforced; single-owner overhead                                                                         | Over-built → P9    |

Correction to my earlier reply: I said `scaffold-jga` (frontend audit advisories) was open. Live ledger
check (`bd show scaffold-jga`) shows it **CLOSED**; that was a stale memory. Pre-existing open items are only
the `scaffold-g2h` epic and its 3 deferred children (untouched by this plan).

## Principles (decision rules for agents)

1. **No new infrastructure components.** Everything rides Postgres, Redis, NATS JetStream, Traefik, Loki/Prometheus/Grafana.
2. **Libs before services; generator before hand-written.** New code path: research-and-reuse → lib → generated service.
3. **Every bead has a one-command verifier written before work starts** (A2); close only with it re-run and quoted (A1).
4. **Deterministic by default.** Agent behaviour is tested with FakeLLM/cassettes; live LLM is opt-in (H2).
5. **Budgets everywhere:** steps/tokens/cost per run, p95 per endpoint, bundle size, pool connections, coverage ratchet.
6. **Don't build ahead of need:** Temporal, OTel/Tempo, pgvector, k8s, service mesh, mutation testing — each has a written trigger (d_engine, d_obs, s_memory) instead of an implementation.

## Human gates (only these need the owner)

| Gate | Where                              | What the owner supplies                     | Unattended behaviour                                                                 |
| ---- | ---------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| H1   | `d_deploy`, `dp_tls`, `ops_deploy` | target host, domain, ACME email, SSH access | Build everything to `--dry-run`/config-validated; leave live steps OPEN with trigger |
| H2   | `e_live`                           | LLM provider/API key                        | Offline cassettes only                                                               |
| H3   | whole program                      | git push / PR / spending money (class X)    | Commit locally; never push                                                           |
| H4   | `df_signoff`                       | accept demo of dogfood product              | Stays open; not a pause reason                                                       |

All other choices are class R/S: decide with recommended default, record in bead notes + ADR.

## Phases and features (goal mirror = one task per feature epic, 37 ≤ 48)

| Phase               | Outcome                                                                                                                                                                | Features |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| P0 `scaffold-ogp.1` | Decisions recorded as ADRs (LLM gateway, workflow engine, secrets, observability, deployment, catalog freeze) + memory spike                                           | F0       |
| P1 `.2`             | Fix verified defects: ml-service non-blocking + cache; queue backoff/DLQ/idempotency; worker split; uvicorn/http/db hardening                                          | F1a–c    |
| P2 `.3`             | `scaffold-service` lib, migrate both services, single Dockerfile, schema-per-service, `make new-service`, doctor/dev/scale-ready compose                               | F2a–d    |
| P3 `.4`             | `scaffold-agent` lib (LLM client, tools, prompts, state machine, engine, budgets, HITL, dispatch, SSE/fan-out), `workflow-service`, reference workflow, eval harness   | F3a–g    |
| P4 `.5`             | Correlation id, agent metrics, dashboards-as-code, alerts, load budgets, scale proof, pool-budget check, index review, baseline                                        | F4a–c    |
| P5 `.6`             | Operating model, single AGENTS.md, DoD catalog, libs index, research/intake/plan skills, spec template + `make accept`, hooks, changed-gates, agent-context, bead lint | F5a–d    |
| P6 `.7`             | Coverage ratchet, import-linter, loop-lag helper, OpenAPI snapshots, property tests, fast `make check` (<120s), CI cache/nightly/secret scan/licences                  | F6a–c    |
| P7 `.8`             | Catalog freeze, bundle budget, typed client, run stream hook + timeline/approval/output/Runs page, Playwright smoke                                                    | F7a–d    |
| P8 `.9`             | Prod compose, TLS, hardening, CORS/headers, auth lib + wiring, rate limits, backup drill, deploy/rollback                                                              | F8a–c    |
| P9 `.10`            | Docs audit + diet, generated API docs/libs index, README quickstart, agentic architecture doc, rule amendments                                                         | F9a–c    |
| P10 `.11`           | Dogfood `link-summarizer` built by agents from one-line idea; full battery, perf evidence, advisor review, final report                                                | F10a–b   |

### Goal task mirror (feature epics; `[bead-id ×K]` = leaf count)

| Task id (bead)    | Key  | Leaves | Title                                                        |
| ----------------- | ---- | ------ | ------------------------------------------------------------ |
| scaffold-ogp.1.1  | F0   | ×7     | Architecture decisions                                       |
| scaffold-ogp.2.1  | F1a  | ×2     | ml-service non-blocking inference                            |
| scaffold-ogp.2.2  | F1b  | ×4     | Queue resilience: backoff, DLQ, idempotency                  |
| scaffold-ogp.2.3  | F1c  | ×4     | Runtime hardening: worker split, uvicorn, http, db           |
| scaffold-ogp.3.1  | F2a  | ×4     | scaffold-service shared library                              |
| scaffold-ogp.3.2  | F2b  | ×4     | Migrate existing services onto scaffold-service              |
| scaffold-ogp.3.3  | F2c  | ×5     | Service generator (make new-service)                         |
| scaffold-ogp.3.4  | F2d  | ×3     | Developer experience: doctor, dev watch, scale-ready compose |
| scaffold-ogp.4.1  | F3a  | ×5     | LLM client                                                   |
| scaffold-ogp.4.2  | F3b  | ×4     | Tools, prompts, agent threat model                           |
| scaffold-ogp.4.3  | F3c  | ×3     | Run model: state machine, events, store                      |
| scaffold-ogp.4.4  | F3d  | ×5     | Workflow engine                                              |
| scaffold-ogp.4.5  | F3e  | ×2     | Live streaming of runs                                       |
| scaffold-ogp.4.6  | F3f  | ×5     | workflow-service deployable                                  |
| scaffold-ogp.4.7  | F3g  | ×3     | Eval harness                                                 |
| scaffold-ogp.5.1  | F4a  | ×3     | Correlation and structured logging                           |
| scaffold-ogp.5.2  | F4b  | ×3     | Metrics, dashboards, alerts                                  |
| scaffold-ogp.5.3  | F4c  | ×6     | Performance budgets and scale proof                          |
| scaffold-ogp.6.1  | F5a  | ×4     | Agent operating model and instruction consolidation          |
| scaffold-ogp.6.2  | F5b  | ×2     | Research and reuse                                           |
| scaffold-ogp.6.3  | F5c  | ×5     | Intake, spec and acceptance                                  |
| scaffold-ogp.6.4  | F5d  | ×7     | Breakdown and autonomy tooling                               |
| scaffold-ogp.7.1  | F6a  | ×4     | Coverage and architecture fitness                            |
| scaffold-ogp.7.2  | F6b  | ×2     | Contract and property tests                                  |
| scaffold-ogp.7.3  | F6c  | ×5     | CI speed and security scanning                               |
| scaffold-ogp.8.1  | F7a  | ×2     | Design-system freeze and bundle budget                       |
| scaffold-ogp.8.2  | F7b  | ×2     | Typed API client                                             |
| scaffold-ogp.8.3  | F7c  | ×5     | Agent UI                                                     |
| scaffold-ogp.8.4  | F7d  | ×2     | End-to-end smoke                                             |
| scaffold-ogp.9.1  | F8a  | ×4     | Production compose, TLS, hardening                           |
| scaffold-ogp.9.2  | F8b  | ×3     | Auth and rate limits                                         |
| scaffold-ogp.9.3  | F8c  | ×3     | Ops: backup, deploy, rollback                                |
| scaffold-ogp.10.1 | F9a  | ×2     | Docs diet                                                    |
| scaffold-ogp.10.2 | F9b  | ×3     | Generated and verified docs                                  |
| scaffold-ogp.10.3 | F9c  | ×3     | Architecture docs                                            |
| scaffold-ogp.11.1 | F10a | ×4     | Dogfood product built by agents from an idea                 |
| scaffold-ogp.11.2 | F10b | ×4     | Final verification and review                                |

Mirror rule (goal-beads-mapping): 37 tasks, 11 slots of headroom; `verification_contract` = the feature epic's DoD
(`bd list --parent <id> --status open,in_progress,blocked --json` empty). Regenerate from a fresh `bd list --json`
at goal creation; never from this table.

## Critical path (hard edges)

`d_*` decisions → `s_skel` → `s_factory` → `m_example`/`m_ml` → generator (`g_tmpl`→`g_make`) → `ws_gen` → `ws_db` → `ws_api` → `ws_worker` → `ws_ref` → UI (`ui_page`) → `e2e_pw` → dogfood (`df_*`) → final verification.
Parallel lanes that can run any time: P1 fixes, `q_*`/`h_*`, P5 docs/skills not depending on generator, P6 `q_covbase`/`q_imports`, `p_budget`, `au_hooks`, `au_bead`.

## Execution protocol per leaf (beads-execution-gates)

1. `bd update <id> --claim`; read the bead's DoD; run it first (should fail — red).
2. Research-and-reuse: libs index / gitnexus `impact` before editing symbols; cite hits in notes.
3. Implement the smallest change; one commit per bead (conventional commit).
4. Re-run DoD + `lens_diagnostics` clean on changed paths + `make check` (once it exists).
5. `bd close <id> --reason` quoting DoD output; sync touched docs in the same commit.
6. Never push (H3), never `--no-verify`. Refused guard = tooling blocker; record and continue.

## Goal draft (use `goal-beads-mapping` before `create_goal`/`/goal-direct`)

Objective: Deliver the agentic scaffold per `plan/2026-12-12_agentic-scaffold.md` — truth: bd epic `scaffold-ogp`.
Done = epic has 0 open/in_progress/blocked non-epic descendants except DEFERRED carriers and human-gated beads
(H1–H4) named in the completion summary; `make verify-full` green with artifact quoted; load/scale evidence in
`docs/PERFORMANCE.md`; dogfood `make accept SPEC=link-summarizer` passes; advisor review (A3) recorded.

## Launching the goal

Use `/goal` (guided: you confirm the 37-task mirror once). Not `/sisyphus` (the beads are a dependency graph, not an
ordered list) and not `/goal-direct` (skips mirror review). Then enable the completion auditor in `/goal-settings`
(or `Ctrl+Shift+A`).

```text
/goal Deliver the agentic scaffold. Truth: bd epic scaffold-ogp. Design and rules: plan/2026-12-12_agentic-scaffold.md (Principles, Human gates, Execution protocol). First: read AGENTS.md, create branch agentic-scaffold and make a baseline commit of the plan files, .beads/issues.jsonl and the pyproject.toml ruff ignore (leave scripts/load-test.sh out). Build the goal mirror from a fresh `bd list --parent scaffold-ogp --json` per the goal-beads-mapping skill: one task per feature epic, title [bead-id xK], verification_contract = the epic DoD. Execute leaves in `bd ready` order per beads-execution-gates: claim, run the DoD first (create the verifier if it does not exist), research-and-reuse (libs/, gitnexus impact before editing symbols), one conventional commit per bead, re-run DoD + lens_diagnostics + ruff/mypy/pytest on touched paths, bd close quoting the output. Commit locally only; never git push, never bd dolt push, never --no-verify. Class R decisions: decide with the bead's recommended default and record in bead notes + docs/adr/ADR.md; close the d_* decision beads this way. Class X (push/PR, spending, real LLM key, real deploy/DNS/TLS, credentials): do not perform; mark UNVERIFIED, continue. Beads labelled human-gate (dp_tls, ops_deploy, e_live, df_signoff): build to dry-run/offline, leave the live step open with its trigger; they are not pause reasons. If a bead DoD is broken or has a placeholder, repair it with bd update plus a Decision note; never weaken it to pass. Live-stack DoDs: run make up/doctor if possible, else record UNVERIFIED, never passed. Stale pi-lens import findings: adjudicate with ruff, uv run python -c imports and pytest; never edit valid code to silence them. A verifier failing after 3 attempts: mark the bead blocked with a note and take the next ready bead. State lives in beads: after compaction or in a new session run bd prime, bd ready and /goal-status, then continue the current feature epic; never rebuild the mirror from memory; never re-run plan/*-beads-spec.py. No new infrastructure components; libs before services; services via make new-service once it exists. scaffold-g2h and its children are out of scope. Done: zero open non-epic scaffold-ogp beads except named human-gate/deferred ones; make verify-full green with artifact quoted; make accept SPEC=link-summarizer passes; advisor review recorded on scaffold-ogp.
```

Known pre-launch facts: `scripts/load-test.sh` was modified before this plan (not part of it); `ruff check .` and
`ruff format --check .` pass for the whole repo including `plan/` (per-file ignore in `pyproject.toml`); pi-lens
reports ~133 findings (mostly style) that were not individually adjudicated.

## Risks

| Risk                                                  | Mitigation                                                                                                           |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Scope creep (187 beads)                               | Phases are independently shippable; P0→P3 is the MVP of "agentic"; P8 gated by H1; P7 catalog is frozen not extended |
| Generator + factory refactor breaks existing services | `m_*` beads keep tests green and OpenAPI unchanged; snapshots (`k_openapi`) added early                              |
| Live-stack DoDs not runnable offline                  | Marked `Needs live stack`; offline analogue (config/unit tests) precedes each                                        |
| Workflow engine bespoke complexity                    | Triggers to adopt Temporal in `d_engine`; engine kept to ~5 modules with property tests                              |
| Stale lens/pyright import errors                      | Adjudicate with fresh probe + `uv run python -c` import; never edit valid code (engram #3556)                        |
| DoD commands are plans, not yet runnable              | `au_bead` lints DoD presence; each leaf's first step is to make its verifier exist and fail                          |

## Explicitly not in this plan (by design)

Kubernetes/Helm, service mesh, Temporal/LangGraph adoption, OpenTelemetry+Tempo, vector DB (spike only), mutation testing,
per-service databases, multi-tenant auth, a second LLM gateway/queue/cache, extending the design-system catalog.

## Verification of this plan (run this session)

- `python3 plan/2026-12-12_agentic-scaffold-beads-spec.py --check` → 49 epics, 138 leaves, 37 features, 178 hard edges.
- `bd stats`: Total 350 → 537 (+187 = spec count); Open 191 = 187 + 4 pre-existing.
- JSON probe: 178 `blocks` edges among spec beads; 0 beads missing any of the 11 required sections; 0 unsubstituted epic DoD placeholders; `bd dep cycles` → none.
