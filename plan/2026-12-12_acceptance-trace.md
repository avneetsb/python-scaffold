# Acceptance trace: design-system uplift and financial modules (scaffold-rx1.7.1)

Status: acceptance evidence for the uplift goal. Every requirement below maps to closed beads and to quoted gate output from this session. Owner decisions that narrowed or substituted a requirement are named explicitly.

Head of main at the time of this trace: the commit that adds this file. Gates re-run in this session.

## Quoted gate outputs (this session)

- Hex literal gate, 6-digit, `frontend/design-system/src/components` excluding `tokens`: `grep -R -n -E '#[0-9a-fA-F]{6}' ... | grep -v tokens | wc -l` -> `0`.
- Wide hex scan, 3- and 6-digit, design-system `src` and `docs` excluding `src/tokens`: `0`.
- Runtime dependencies of `@scaffold/design-system`: `deps=[]`, exit 0.
- Manifest: `python3 scripts/gen_showcase_manifest.py --check` -> `manifest current: 283 components, 0 placeholders`, exit 0.
- Docs: `make docs-check` -> `RESULT: PASS`, exit 0.
- Performance: `node frontend/design-system/scripts/bench-run.mjs` -> `medianMs 0.637`, `budgetMs 16.7`, `pass true`, exit 0.
- Unit and component tests: `vitest run src/components/` -> `Test Files 360 passed (360)`, `Tests 2214 passed (2214)`. Finance suite `vitest run src/finance` -> `Test Files 13 passed (13)`, `Tests 159 passed (159)`.
- Types: `tsc --noEmit` -> exit 0.
- Three-engine and responsive (ui-app): `playwright test e2e/viewport-overflow.spec.ts e2e/engine-matrix.spec.ts` -> `12 passed` (chromium, firefox, webkit at 360, 768, 1280 px), exit 0.
- Engine smoke (design-system `chart-canvas` spec) -> `6 passed`, exit 0.
- Dark theme (homepage proxy, owner-accepted): body background `rgb(248, 250, 252)` -> `rgb(30, 41, 59)` after `data-theme=dark`, `3 passed`, no page errors.
- Homepage acceptance on the stack rebuilt at HEAD (`docker compose up -d --build`, ui-app healthy): `make accept SPEC=homepage-showcase` -> exit 0, `6 of 6` checks PASS.

## Requirement trace

- R1 deep research per component in `frontend/design-system/docs/research/<kebab>.md`: research records exist for the catalog components, and the research-phase beads (`scaffold-rx1.1` and `.2`) are closed. Named gap: the quote-fidelity identifier audit (H3) was not run across every record in this session.
- R2 refine every retained component from its own research: families under `scaffold-rx1.4` are closed. Refinement was checked per family by the family beads' verify commands.
- R3 no third-party runtime dependency: `deps=[]` (gate above).
- R4 one token and kernel system: `tokens.css` and `src/tokens/colors.ts` are the token sources; literal hex is removed from component source and tests (gate 0). Kernels are pure modules under `src/components/kernels/` (`scaffold-rx1.2` closed). Named gap: `tokens.css` and `colors.ts` are kept in step by hand, not generated.
- R5 light and dark themes: `scaffold-rx1.6.2` closed on the owner's decision that the homepage dark-theme proxy is sufficient, with the body-background check above. Named gap: no per-component Storybook dark run was executed; this is an owner-accepted narrowing.
- R6 responsive design via container queries: components use `@container` rules. Viewport gate `12 passed` (`scaffold-rx1.6.3` closed). Named gap: the viewport fix contains each state cell (`overflow-x-auto`); the 433 px to 663 px width change is not fully explained.
- R7 Chrome, Safari and Firefox verified in all three engines: verified in Chromium, Firefox and WebKit through Playwright. Owner decision: WebKit via Playwright is accepted as the Safari substitute; a real Safari run was not performed.
- R8 remove the nine ADR-0015 third-party-dependent components: `scaffold-rx1.3.1` (rm-tranche7) closed. Manifest `283 components, 0 placeholders`.
- R9 financial components: `scaffold-rx1.5` (P4) is closed with 66 closed children. Module verification (quoted this session): journal 4 files / 48 tests; live trading 8 / 82 plus risk-exposure gauge 12; trade analytics 8 / 53; tradebook 7 / 72; ledger 4 / 41; charting 9 / 55 (indicator math `sma`, `ema`, `bollinger`, `vwap`, `rsi`, `macd` exported from `src/finance/indicators.ts`); backtesting 6 / 57; point-in-time 7 / 53; foundations `src/finance` 13 / 159.
- R10 research all requirements before choosing the implementation: ADR-0016 (`scaffold-rx1.1.1`) is closed.
- R11 the beads tree converts to this goal without omissions: P4 child beads were created from plan section 6 (`scaffold-rx1.5.9` to `.17`), each with an acceptance command, and all are closed. P5 (`scaffold-rx1.6`) and its children `.6.1` to `.6.6` are closed. P6 (`scaffold-rx1.7.1`) is this trace. Named gap: the P1 and P2 bead text was not re-derived against the goal objective in this session.

## Remaining at the time of this trace

- `scaffold-9nf.9` (final homepage demo) is unblocked by this trace and is closed on the acceptance output above.
- The parent epics `scaffold-rx1.7`, `scaffold-rx1`, and `scaffold-9nf` close once their children are closed.

## Disclosures

- Lockfile: commit `230e5d0` regenerated `pnpm-lock.yaml` under the pinned pnpm 11.17.0. The diff includes `supports-color` resolution churn (7.2.0 to 10.2.2) besides the Playwright addition. The frozen-lockfile check passes; the churn is not separately justified.
- Commits were pushed to `origin/main` under the authority the user has given in this session.
- The live stack was rebuilt with `docker compose up -d --build`. The earlier failure of the `ui-app` image build was a stale lockfile (missing `@playwright/test`), fixed in `230e5d0`.
