# Acceptance trace: design-system uplift and financial modules (scaffold-rx1.7.1)

Status: **open**. This trace records each requirement's status against closed beads and quoted gate output. It is not a completion claim. Rows marked Open point to follow-up beads under `scaffold-rx1.7`.

## Quoted gate outputs (re-run this session; logs under /tmp/pi/01a26b1c-941d-72b8-a1e0-eaffcdcb261c/gates)

- 6-digit hex literal gate, `frontend/design-system/src/components` excl. `tokens`: `0`.
- Wide hex scan (3- and 6-digit), design-system `src` and `docs` excl. `src/tokens`: `0`.
- Runtime dependencies: `deps=[]`.
- Manifest: `python3 scripts/gen_showcase_manifest.py --check` -> `manifest current: 283 components, 0 placeholders`, exit 0. The 283 counts export names: 4 components, 25 kernels, 2 catalog, 252 presets (generator `classify()`).
- Docs: `make docs-check` -> `RESULT: PASS`, exit 0.
- Performance: `bench-run.mjs` -> `medianMs 0.637`, `budgetMs 16.7`, `pass true`, exit 0.
- Unit and component tests: `vitest run src/components/` -> `Test Files 360 passed (360)`, `Tests 2214 passed (2214)`. Finance: `vitest run src/finance` -> `13 passed`, `159 passed`.
- Types: `tsc --noEmit` -> exit 0.
- Three-engine and responsive (ui-app): viewport-overflow and engine-matrix specs -> `12 passed`, exit 0.
- Engine smoke (chart-canvas spec) -> `6 passed`, exit 0.
- Dark-theme homepage proxy: body background `rgb(248, 250, 252)` -> `rgb(30, 41, 59)`, `3 passed`, no page errors (run earlier this session; re-run pending on the final tree).
- Homepage acceptance on the stack rebuilt at HEAD: `make accept SPEC=homepage-showcase` -> exit 0, `6 of 6` PASS.

## Requirement status

| Req | Requirement (goal objective)                              | Status              | Evidence                                                                                                                                                                               | Open item                                                                     |
| --- | --------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| R1  | Deep research per component in `docs/research/<kebab>.md` | Met, with gap       | research records exist; `rx1.1` and `rx1.2` closed                                                                                                                                     | `scaffold-rx1.7.2` (H3 quote-fidelity audit not run)                          |
| R2  | Refine every retained component from its research         | Met                 | `rx1.4` families closed, each with its verify command                                                                                                                                  | none                                                                          |
| R3  | No third-party runtime dependency                         | Met                 | `deps=[]`                                                                                                                                                                              | none                                                                          |
| R4  | One token and kernel system                               | Met, with gap       | hex gate 0; kernels pure; `rx1.2` closed                                                                                                                                               | `scaffold-rx1.7.5` (tokens.css and colors.ts kept in step by hand)            |
| R5  | Light and dark themes                                     | Met by owner waiver | homepage dark proxy, 3 engines                                                                                                                                                         | `scaffold-rx1.7.8` (per-component Storybook dark run waived by owner)         |
| R6  | Responsive via container queries                          | Met, with gap       | viewport gate 12 passed; `rx1.6.3` closed                                                                                                                                              | `scaffold-rx1.7.4` (433 to 663 px width change unexplained)                   |
| R7  | Chrome, Safari and Firefox in all three engines           | Met by owner waiver | Chromium, Firefox and WebKit via Playwright                                                                                                                                            | `scaffold-rx1.7.7` (real Safari not run; waived by owner)                     |
| R8  | Remove the nine ADR-0015 components                       | Met                 | `rx1.3.1` closed; manifest 0 placeholders                                                                                                                                              | none                                                                          |
| R9  | Financial components                                      | Met                 | `rx1.5` closed with 66 children; module tests: journal 48, live trading 82 + 12, analytics 53, tradebook 72, ledger 41, charting 55, backtesting 57, point-in-time 53, foundations 159 | none                                                                          |
| R10 | Research before choosing the implementation               | Met                 | ADR-0016 (`rx1.1.1`) closed                                                                                                                                                            | none                                                                          |
| R11 | Beads tree converts to the goal without omissions         | Met, with gap       | P4 children `rx1.5.9` to `.17` created and closed; P5 `rx1.6` and children closed                                                                                                      | `scaffold-rx1.7.3` (P1 and P2 bead text not re-derived against the objective) |

Count reconciliation: `AGENTS.md` line 82 says 231 components; the manifest counts 283 export names with 0 placeholders. Tracked by `scaffold-rx1.7.6`.

## Owner decisions recorded

- Homepage dark-theme proxy is sufficient for the dark-theme DoD (R5).
- WebKit via Playwright is accepted as the Safari substitute (R7).

## Disclosures

- Lockfile: `230e5d0` regenerated `pnpm-lock.yaml` under the pinned pnpm 11.17.0; the diff includes `supports-color` resolution churn (7.2.0 to 10.2.2) beyond the Playwright addition. The frozen check passes; the churn is not separately justified.
- Commits were pushed to `origin/main` under the authority given in this session.
- The live stack was rebuilt with `docker compose up -d --build`. The earlier `ui-app` build failure was the stale lockfile, fixed in `230e5d0`.
