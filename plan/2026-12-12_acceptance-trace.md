<!-- markdownlint-disable MD013 -->

# Acceptance trace: design-system uplift and financial modules (scaffold-rx1.7.1)

Status: **open**. Gates re-run in session 2026-12-13 and quoted in the closing notes: hex literal gate 0; runtime dependencies empty; manifest 283 components, 0 placeholders; vitest src/components 360 files, 2214 tests; tsc exit 0; playwright viewport-overflow and engine-matrix 12 passed; bench median 0.654 ms vs 16.7 ms; homepage acceptance 6 of 6. Rows R2 to R11 rest on previously closed beads and were not all re-run. R5 and R7 rest on owner waivers. The trace is not a completion claim until the rows are re-verified.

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

| Req | Requirement (goal objective)                      | Status              | Evidence                                                                                                                                                                                                                                                                                                                                                                                  | Open item                                                             |
| --- | ------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| R1  | Deep research per component in docs/research      | Met, with gap       | 276 records, each with a per-record H3 audit note. URLs re-fetched this session; dead and bot-blocked citations deleted; four quotes not on their cited pages paraphrased. Gap: the quote check is a normalised substring match; batch labels were applied by record group, not by per-record reading; the status and text caches live in the session scratch directory, not in the repo. | none recorded as closed                                               |
| R2  | Refine every retained component from its research | Met                 | `rx1.4` families closed, each with its verify command                                                                                                                                                                                                                                                                                                                                     | none                                                                  |
| R3  | No third-party runtime dependency                 | Met                 | `deps=[]`                                                                                                                                                                                                                                                                                                                                                                                 | none                                                                  |
| R4  | One token and kernel system                       | Met                 | hex gate 0; kernels pure; `rx1.2` closed; drift check `pnpm run check:tokens` (scripts/check-token-drift.mjs) -> `token drift: checked 2 pair(s), problems 0`, exit 0. The check covers the brand scale in colors.ts (COLOR_BRAND_500 and COLOR_BRAND_600) against tokens.css; other constants are fixtures, not tokens.                                                                  | none                                                                  |
| R5  | Light and dark themes                             | Met by owner waiver | homepage dark proxy, 3 engines                                                                                                                                                                                                                                                                                                                                                            | `scaffold-rx1.7.8` (per-component Storybook dark run waived by owner) |
| R6  | Responsive via container queries                  | Met                 | viewport gate 12 passed; at 360 px the live homepage has documentElement.scrollWidth 360 = clientWidth 360 in chromium, firefox and webkit (probe in plan/evidence-2026-12-13-width-probe-360px.txt). A table in a state cell is about 975 px wide and scrolls inside its own cell. The 433 px figure is the pre-fix measurement; the 663 px figure was unsourced and is withdrawn.       | none                                                                  |
| R7  | Chrome, Safari and Firefox in all three engines   | Met by owner waiver | Chromium, Firefox and WebKit via Playwright                                                                                                                                                                                                                                                                                                                                               | `scaffold-rx1.7.7` (real Safari not run; waived by owner)             |
| R8  | Remove the nine ADR-0015 components               | Met                 | `rx1.3.1` closed; manifest 0 placeholders                                                                                                                                                                                                                                                                                                                                                 | none                                                                  |
| R9  | Financial components                              | Met                 | `rx1.5` closed with 66 children; module tests: journal 48, live trading 82 + 12, analytics 53, tradebook 72, ledger 41, charting 55, backtesting 57, point-in-time 53, foundations 159                                                                                                                                                                                                    | none                                                                  |
| R10 | Research before choosing the implementation       | Met                 | ADR-0016 (`rx1.1.1`) closed                                                                                                                                                                                                                                                                                                                                                               | none                                                                  |
| R11 | Beads tree converts to the goal without omissions | Met                 | P1/P2 titles re-derived against the objective (`scaffold-rx1.7.3`, closed; mapping in its comment); P4 children `rx1.5.9` to `.17` closed; P5 `rx1.6` and children closed                                                                                                                                                                                                                 | none                                                                  |

Count reconciliation: `AGENTS.md` line 82 says 231 components; the manifest counts 283 export names with 0 placeholders. Tracked by `scaffold-rx1.7.6`.

## Owner decisions recorded

- Homepage dark-theme proxy is sufficient for the dark-theme DoD (R5).
- WebKit via Playwright is accepted as the Safari substitute (R7).

## Disclosures

- Lockfile: `230e5d0` regenerated `pnpm-lock.yaml` under the pinned pnpm 11.17.0; the diff includes `supports-color` resolution churn (7.2.0 to 10.2.2) beyond the Playwright addition. The frozen check passes; the churn is not separately justified.
- Commits were pushed to `origin/main` under the authority given in this session.
- The live stack was rebuilt with `docker compose up -d --build`. The earlier `ui-app` build failure was the stale lockfile, fixed in `230e5d0`.
