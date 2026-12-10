# Plan: python-scaffold platform

- **Date:** 2026-12-11
- **Goal:** mxi0h074-r8w2c3 (`.pi/goals/active_goal_2026121102001177_mxi0h074-r8w2c3.md`)
- **Ledger:** repo-local `.beads/` (prefix `scaffold`, embedded Dolt). Source of truth = bd; this doc is a thinking artifact.
- **Epic:** scaffold-xjx (root epic); 324 beads seeded — 11 epics, 312 tasks, 1 decision.

## Purpose

Scaffold a domain-agnostic microservice platform and prove the full pattern stack
end to end with one example microservice, an ml-service skeleton, and a React UI
backed by a complete design system. Docs-first, BEADS-tracked, Docker Compose only.

## Evidence (measured this session, not recalled)

- Directory was empty except `.unipi/`; `mem_search "scaffold monorepo microservice"` → no prior record.
- Tools present: python 3.15.2, node 26.14.0, pnpm 11.17.0, docker 29.10.1 (daemon up), bd 1.3.4, ruff 0.17.6, uv 0.11.31.
- Milestone 1 (repo-foundation) complete: commits `2b418fa`, `771f140`; `ruff check`, `pnpm lint`, `pnpm format:check` all exit 0.
- `bd init` created the repo-local ledger; `bd list` → "No issues found." exit 0; `embeddeddolt/` untracked.

## Phases (one epic each)

| #   | Epic key          | Milestone                                                                  | Depends on           |
| --- | ----------------- | -------------------------------------------------------------------------- | -------------------- |
| 1   | `infra`           | Docker Compose stack (db, cache, queue, gateway, secrets, logging, mlflow) | repo-foundation      |
| 2   | `libs`            | Shared Python helper libraries (7) + pooling enforcement                   | repo-foundation      |
| 3   | `example-service` | FastAPI boilerplate proving the pattern stack                              | infra, libs          |
| 4   | `ml-service`      | Training/inference skeleton with MLflow                                    | infra, libs          |
| 5   | `design-system`   | React+TS component library + Storybook (~210 components)                   | repo-foundation      |
| 6   | `ui-app`          | React+Vite+Tailwind app consuming design-system                            | design-system, infra |
| 7   | `agents`          | Agent lifecycle config (pi, codex, claude, antigravity, copilot)           | repo-foundation      |
| 8   | `docs`            | Full documentation suite (45+ docs + templates)                            | all build phases     |
| 9   | `quality`         | Lint/format/test/OpenAPI/compose-e2e/perf gates                            | all build phases     |
| 10  | `report`          | Final report (files, services, tests, docs, unverified)                    | quality              |

## Human gates

**None.** Local setup, no auth, OpenBao runs in dev mode with generated dev
secrets, no real credentials/logins/hardware/legal acceptance. The whole program
is automatable. (OpenBao init/unseal is scripted, not a human step.)

## Decisions

- **License: MIT** (default for an open-source scaffold; goal lists LICENSE but not which). Recorded as a `decision` bead.
- **Python:** `requires-python >=3.12`; uv workspace.
- **Design system:** one atomic bead per listed component (+ its Storybook story), generated programmatically.
- **Stack:** fixed per goal; no substitutions without an ADR.

## Decomposition mechanics

Bulk-created by `scripts/seed_beads_ledger.py` (one-shot, crash-safe key→id map,
refuses to re-run if the ledger is non-empty). Pre-run gates: `py_compile` + AST
arity scan. Post-run verification: `bd stats` delta, `bd list --json` edge count,
`bd show` of a sample leaf (all 11 sections). Ledger artifact:
`plan/2026-12-11_python-scaffold-beads-ledger.md`, generated from the id map.
