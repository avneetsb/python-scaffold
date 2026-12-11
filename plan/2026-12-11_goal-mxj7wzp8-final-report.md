# Final report — goal mxj7wzp8 (python-scaffold hardening)

Date: 2026-12-11 · Result: **complete** · Companions:
`plan/2026-12-11_goal-mxj7wzp8-hardening.md`,
`plan/2026-12-11_goal-mxj7wzp8-diagnostics.md`. Every figure below is
anchored by command output quoted from this same session.

## 1. Final verification battery

`make verify` → `RESULT: PASS (18 stages)`, run `20261211T180914Z`,
artifacts `~/.agents/verification/battery/20261211T180914Z`. Quoted stage
lines, verbatim:

```text
ruff-check               PASS      prettier                 PASS
ruff-format              PASS      tsc-design-system        PASS
pytest-unit              PASS      tsc-ui-app               PASS
mypy                     PASS      vitest-design-system     PASS
eslint                   PASS      vitest-ui-app            PASS
storybook-build          PASS      docs-verifier            PASS
coverage-audit           PASS      yamllint                 PASS
markdownlint             PASS      actionlint               PASS
zizmor                   PASS      shellcheck               PASS
```

Supplementary quotes from the same run's artifacts:

- pytest: `76 passed, 6 skipped, 1 warning in 1.01s`
- vitest design-system: `Test Files  4 passed (4)` / `Tests  14 passed (14)`
- vitest ui-app: `Test Files  2 passed (2)` / `Tests  8 passed (8)`
- docs-verifier: `Named docs: 40/40`, `Broken internal links: 0`,
  `llms.txt links: 29/29`, `RESULT: PASS`

Honest sequence: the first re-run (`20261211T180804Z`) returned
`FAIL (1 of 18)` — `docs/guides/TESTING.md:34 error
MD046/code-block-style` (indented code block in the new load-testing
section). Fixed to fenced style; the re-run above is the passing state.
This proves the class-8 fix (real globbed mdlint gate) is live, not vacuous.

## 2. Beads ledger

Closed under this goal (`bd show`, quoted this turn):

| Bead         | Status quote    | Closure evidence                                                                                                                                                     |
| ------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| scaffold-fom | `[P2 · CLOSED]` | root cause corrected in bd notes (merge-ref inheritance of main's red integration window; cold-cache hypothesis disproved by run timestamps 48815778768/48816163302) |
| scaffold-fsl | `[P2 · CLOSED]` | commit 0f82781 (CI_CD_SETUP.md synced to real pipeline)                                                                                                              |
| scaffold-krm | `[P3 · CLOSED]` | ADR-0003 + 9/9 conforming digest refs, commit 9d3638e                                                                                                                |
| scaffold-6le | CLOSED          | commit f962288; close comment quotes vitest asserts                                                                                                                  |
| scaffold-9z6 | CLOSED          | commit 68e1347; close comment quotes `make_storybook_serve_http=200`                                                                                                 |
| scaffold-b64 | CLOSED          | commits de20ab5 (migrate-first fix) + 1c5b644 (suite); close comment quotes run 20261211T180449Z                                                                     |

Open beads — `bd list --status open` → `Total: 4 issues (4 open, 0 in
progress)`, every one carrying a stated reason:

- `scaffold-g2h` (epic): open pending its three harness-side children;
  reason-stated comment added this turn (11/14 children closed, listed).
- `scaffold-sn7`, `scaffold-34o`, `scaffold-6co`: `LABELS: harness`; each
  carries reason + Trigger + Verify in its own notes (verified via
  `bd show` this turn). Operator-domain items outside this repo by design.

## 3. Diagnostic dispositions (36 entries)

Full table: `plan/2026-12-11_goal-mxj7wzp8-diagnostics.md` (commit 1f7cd05,
re-proof addendum ff7cc52). Quoted summary from that file this turn:

- Classes 1–6 (34 entries) — false positive / config-adjudicated: stale
  pyright `import-not-found` ×29 (re-proved: `ALL 16 MODULES RESOLVE IN UV
WORKSPACE VENV`), prettier-vs-yamllint spacing (`.yamllint.yaml` config
  wins), MD033/MD041 story-mdx (file+config adjudication), JSONC trailing
  commas (cli2 parses fine), audit-script containment guard (present 3 lines
  above), spellchecker hitting the beads ID `fom` ×4.
- Class 7 — **genuine**: coverage-audit goal-lifecycle coupling (active goal
  shadowed the archive). Fixed, commit 0028fa9; stage PASS in every battery
  since, including §1 above.
- Class 8 — **genuine**: vacuous markdownlint gate (bare cli2 lints 0
  files). Fixed, commit 340492e (globbed stage wired into verify_all.sh);
  §1's FAIL→PASS sequence is its live proof.

## 4. Commits (goal era, local `main`)

From the plan commit through the last chore commit — 18 commits, subjects
verbatim from `git log`:

```text
1f7cd05 docs(plan): goal mxj7wzp8 hardening plan + diagnostic disposition table
0f82781 docs(ci): sync CI_CD_SETUP with wired pipeline; cover protection/dependabot/audits
9d3638e build(pinning): ADR-0003 — digest-pin runtime images, exact-tag build bases
915d332 build(determinism): non-root lean images, port surface, clean-export proof
88085d8 fix(types): direct PythonModel import so workspace-wide mypy passes
340492e feat(gates): wire extended authorities into battery+CI; enforcement & perf docs
0028fa9 docs(sdlc): canonical stage map with battery-CI parity; fix coverage-audit shadowing
069eea2 chore(ml): pi-lens-ignore for skeleton float() coercion (won't-fix)
58ca785 docs(quality): cross-link SDLC stage map; record t9 execution evidence
5d3ee78 docs(adr): ADR-0004 authority matrix, ADR-0005 SDLC guide placement, ADR-0006 image strategy
f933313 feat(llms): root llms.txt index, verifier-enforced link resolution, cold-build walkthrough
f962288 feat(design-system): compose Chart/Control kernels into ChartPanels & ControlGroups
ff7cc52 docs(diagnostics): class-1 re-proof addendum (goal mxj7wzp8)
68e1347 feat(dx): make storybook-serve with deterministic --no-open path
09bd669 chore(beads): close 6le+9z6; disposition sn7/34o/6co harness-side (goal mxj7wzp8 t12)
de20ab5 fix(docker): migrate-first CMD so fresh volumes get their schema
1c5b644 feat(load): opt-in locust profile with p50/p95/p99 report artifacts
41eb97b chore(beads): close b64 (load suite); completes g2h deferred-child dispositions
```

Remote state measured this turn: `origin/main` = `069eea2`;
`git rev-list --count origin/main..HEAD` = **10** at measurement time —
this report's own commit and the doc fix after it raise that count further
(12 as of `5b01126`). No push was executed by this goal — pushing is an
operator action (X-decision class).

## 5. CI runs (`gh run list`, quoted this turn)

- `main` branch (3 most recent, all `completed success`,
  2026-12-11T17:42Z): `48839258409`, `48839253719`, `48839253368`
  (Dependabot Updates metadata refreshes).
- Dependabot PRs (4 most recent, 2026-12-11T17:44Z): `48839588122`
  **success** (actions/checkout 4.4.0→7.0.1), `48839535968` **failure**
  (react-dom multi-bump), `48839523343` **success** (jsdom 25.0.1→31.0.0),
  `48839520995` **failure** (react multi-bump). The two npm multi-bump
  failures sit on dependabot PR branches, not on any commit of this goal.
- No CI run exists for the 10 unpushed local commits (CI triggers on push).
- Battery↔CI parity is established structurally: `docs/guides/SDLC.md`
  §parity table (commit 0028fa9) + wired extended authorities (340492e).

## 6. Determinism evidence

- **One-command rebuild**: `make up` from a clean checkout now provisions
  the governed schema itself (migrate-first CMD, de20ab5). Proven end-to-end
  this turn: fresh volume → tables `alembic_version`, `item`,
  `metric_sample` created at container start → all five endpoints JSON-green
  → load suite clean run.
- **Clean-export proof** (t7, this session): log under
  `~/.agents/verification/battery/goal-mxj7wzp8-cleanexport/` (run
  `…T172823Z`) — `12/12 healthy` + traefik probes; image sizes
  ml-service 2.11GB→1.1GB, example-service 496→307MB; zero host-path
  assumptions in tracked files.
- **Lockfiles tracked** (`git ls-files` quote): `pnpm-lock.yaml`, `uv.lock`.
- **Image pinning**: ADR-0003 (9d3638e) — runtime images digest-pinned,
  build bases exact-tag; 9/9 refs conform.
- **Toolchain pins**: builder copies `ghcr.io/astral-sh/uv:0.11.31`;
  `python:3.12.16-slim` exact tags; locust `>=2.20` resolved and locked in
  `uv.lock` (observed: `locust 2.48.0`).
- **Measured load profile** (b64): run `20261211T180449Z` — `1007`
  requests, `0(0.00%)` failures, aggregate p95 `5.9 ms` / p99 `10.2 ms` at
  `16.82 req/s` over `59.9s`; artifacts archived at
  `~/.agents/verification/load/20261211T180449Z`.

## 7. Success criteria → evidence

| Criterion                                                        | Where proved                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------- |
| Plan file, per-item fields                                       | §3 companions; hardening plan spot-audit 11/11 fields         |
| Open beads closed or reasoned                                    | §2 (3 closed targets + 4 open w/ stated reasons)              |
| 36 diagnostics dispositioned                                     | §3 (classes 1–8, both genuine findings fixed)                 |
| Completion battery green, quoted                                 | §1 (18/18 PASS)                                               |
| Determinism: pins, lockfiles, no host paths, one-command rebuild | §6                                                            |
| Guidelines enforced automatically                                | §1 stages = CI parity (§5); gates wired 340492e               |
| Agentic-docs artifacts                                           | `llms.txt` + `llms.txt links: 29/29` (§1), ADR-0004/0005/0006 |
