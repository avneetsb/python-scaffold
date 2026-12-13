# Acceptance trace: design-system uplift (scaffold-rx1.7.1)

Status: evidence trace with named gaps. Not a completion claim. scaffold-rx1.7.1 stays open until the gaps below are closed or accepted in writing by the owner.

Head of main at time of trace: bbc8634 (pushed). Gates were re-run in this session and quoted below.

## Quoted gate outputs (this session)

- Hex literal gate (6-digit, src/components excl. tokens): `grep -R -n -E '#[0-9a-fA-F]{6}' frontend/design-system/src/components | grep -v tokens | wc -l` -> 0
- Wide hex scan (3- and 6-digit, design-system src and docs excl. src/tokens): 0
- Runtime dependencies: `node -e 'require("./frontend/design-system/package.json")...'` exit 0; deps=[]
- Manifest: `python3 scripts/gen_showcase_manifest.py --check` -> `manifest current: 283 components, 0 placeholders`, exit 0
- Docs: `make docs-check` -> `RESULT: PASS`, exit 0
- Bench: `node frontend/design-system/scripts/bench-run.mjs` -> `{"n":100000,"runs":5,"pixels":100000,"medianMs":0.635,"maxMs":1.121,"budgetMs":16.7,"pass":true}`, exit 0
- Unit and component tests: `vitest run src/components/` -> `Test Files 360 passed (360)`, `Tests 2214 passed (2214)`
- Types: `tsc --noEmit` -> exit 0, no output
- Viewport and cross-engine render (ui-app): `playwright test e2e/viewport-overflow.spec.ts e2e/engine-matrix.spec.ts` -> 12 passed (chromium, firefox, webkit)
- Engine smoke (design-system): 6 passed across chromium, firefox, webkit
- Homepage acceptance on the rebuilt live stack: `make accept SPEC=homepage-showcase` -> exit 0 (6 checks). Earlier single run: `approval_demo_completes_after_approval` failed once and passed on re-run; the cause was not diagnosed (undiagnosed intermittent failure).

## Requirement trace (wording from the goal objective)

- R1 deep research per component in docs/research/<kebab>.md: records exist for the refined components (markdownlint 0 issues in the sweeps). Gap: not every record was re-checked for quote fidelity in this session.
- R2 refine every retained component from its research: families 4.1-4.20 closed under scaffold-rx1.4. Gap: 4.x leaves were verified per family; dark-theme check outstanding (see R5).
- R3 no third-party runtime dependency: runtime deps empty (gate above).
- R4 one token and kernel system: literal hex removed from component source and tests (gate 0); constants live in src/tokens/colors.ts. Gap: tokens.css and colors.ts are two token sources kept in step by hand, not generated.
- R5 light and dark themes: stories exist with Light and Dark variants. Gap: dark-theme story run NOT executed (scaffold-rx1.6.2 DoD names it); visual and contrast checks not run.
- R6 responsive via container queries: containerRule wrappers on refined presets (tests assert the @container rule). Viewport gate 9/9 is containment (overflow-x-auto on state cells), not a per-component width fix. The 433 px to 663 px change in the showcase width is not fully explained.
- R7 Chrome, Safari and Firefox verified in all three engines: Chromium, Firefox and WebKit via Playwright. Gap: WebKit via Playwright is not Safari; real Safari not run. Report as a substitution unless the owner accepts it in writing.
- R8 remove the nine ADR-0015 components: rm-tranche7 (scaffold-rx1.3.1) closed.
- R9 financial components: scaffold-rx1.5 sub-families 5.1-5.8 closed on main, with tests and stories. Gap: browser behaviour for the live-charting components is jsdom plus the cross-engine render check only.
- R10 research all requirements before choosing implementation: research records exist; ADR-0016 (scaffold-rx1.1.1) closed earlier.
- R11 the beads tree converts to this goal without omissions: quoted requirement wording above. Gap: not independently re-derived from the bead tree in this session; the goal mirror is bounded (50 tasks) and beads remain the source of truth.

## Open items that block closure

- scaffold-rx1.6.2: dark-theme story run not executed. Leave open or obtain owner narrowing of the DoD.
- scaffold-rx1.7.1: this trace, with the gaps above; closure needs the owner to accept the R7 substitution and the R5 dark-theme gap, or both gaps closed.
- scaffold-9nf.9: final homepage demo, depends on scaffold-rx1.7.1.

## Disclosures

- Lockfile: commit 230e5d0 regenerated pnpm-lock.yaml with pinned pnpm 11.17.0. The diff includes a supports-color resolution churn (7.2.0 to 10.2.2) besides the Playwright addition. The frozen-lockfile check passes; the churn is not separately justified.
- Commits pushed to origin/main under the team-maintainer authority the user has used in this session; confirm this is the intended policy.
- The live stack was rebuilt with `docker compose up -d --build`; ui-app, workflow-service and link-summarizer report healthy; example-worker was restarting before the rebuild and was up for several minutes afterward.
