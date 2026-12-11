# Plan: goal mxj7wzp8 — deterministic-reproduction hardening

- **Date:** 2026-12-11
- **Goal:** mxj7wzp8 (`.pi/goals/active_goal_2026121122162111_mxj7wzp8-1zfgbe.md`)
- **Ledger:** repo-local `.beads/` (prefix `scaffold`). Source of truth = bd; this doc is the thinking artifact the goal contract requires.
- **Baseline:** HEAD `19dcd7f`, battery artifacts at `~/.agents/verification/battery/goal-mxj7wzp8-baseline/` (snapshot `bd-open-snapshot.txt` holds the open-bead list and date).

## Purpose

Make any application built on this scaffold reproduce identically on any machine:
close the open beads, disposition every pi-lens diagnostic against CLI ground
truth, harden determinism (pins, lockfiles, clean-checkout rebuild), enforce the
guidelines automatically, wire the full SDLC into the verify battery and CI,
record decisions as ADRs, and ship `llms.txt` + cold-build-capable agentic docs.

## Evidence (measured 2026-12-11, not recalled)

- Battery: 10/11 stages PASS; `coverage-audit` FAIL — root cause read from
  `scripts/audit_component_coverage.py`: it falls back to archived goal files
  **only when no `active_goal_*.md` exists**; the new goal file is active and
  lacks the `Design system coverage` section, so archives are never consulted.
- Additional authorities (same turn): yamllint rc=0, markdownlint-cli2 rc=0
  (0 issues/47 files), mypy rc=0 (example-service, 9 files), actionlint rc=0,
  zizmor rc=0 ("No findings to report", 5 inline suppressions), docker build
  rc=0.
- Image sizes (docker images): ml-service **2.11GB**, example-service 496MB,
  design-system 109MB, ui-app 103MB — ml-service conflicts with the lean-image
  constraint; investigate base + layering.
- Open beads (bd, snapshot saved): epic `scaffold-g2h` + children `b64` (load
  tests), `9z6` (Storybook serve), `6le` (compose catalog kernels), `sn7`
  (compaction watchdog), `34o` (tier-probe re-run), `6co` (memrag DRYRUN);
  `scaffold-fom` P2, `scaffold-fsl` P2, `scaffold-krm` P3.
- Enforcement gaps found while reading: TECH_STACK.md claims "mypy (configured)"
  but mypy runs in neither CI nor verify_all.sh; yamllint/markdownlint/actionlint/
  zizmor are authorities per the goal context yet absent from verify_all.sh.
- Machine-specific assumption found: docker-compose.yml maps mlflow host port
  5001 with a macOS ControlCenter comment — parameterize, keep 5001 default.
- Lockfiles already committed: uv.lock, pnpm-lock.yaml (verify no drift remains).
- Second genuine finding (triage): markdownlint gate is vacuous — bare `markdownlint-cli2` lints 0 files (no default globs) and `verify_all.sh` has no mdlint stage; the real command is `markdownlint-cli2 "**/*.md"` → 47 files, 0 issues. Folded into item F.

## Execution order

A → B → C → D → E → F → G → H (interleaved with D/F/G as decisions land) → I → J → K.
Every item ends with its verification command quoted; every push passes
`scripts/verify_all.sh` locally and CI 4/4 green on main before the next item.

---

### A. Fix coverage-audit goal-lifecycle coupling (unblocks a green battery)

- **Source:** baseline battery failure (`coverage-audit FAIL(rc=1)`).
- **Steps:** merge active + archived goal candidates in `load_enumeration()` so
  the scan continues across both trees until a file with the `Design system
coverage` section parses; keep the realpath containment guard (gx4) intact.
- **Files:** `scripts/audit_component_coverage.py`.
- **Verify:** `python3 scripts/audit_component_coverage.py` exits 0 while an
  active goal lacking the section exists; re-run battery → 11/11 PASS.
- **Order:** first — every later push depends on a green battery.

### B. scaffold-fom — dependabot PR integration cold-cache failure (P2)

- **Source:** bead `scaffold-fom`; prior red dependabot runs.
- **Steps:** `bd show scaffold-fom` for recorded evidence; pull the failing
  dependabot run logs (`gh run view --log-failed`) and diff against a green
  push run; identify the health-wait failure mode (image pull latency vs
  wait-loop budget vs cache scope); fix in the integration job (longer/patient
  wait, pre-pull step, or cache-scope correction — smallest mechanism that
  provably clears the failure); trigger a dependabot-style PR to prove it.
- **Files:** `.github/workflows/ci.yml` (integration job), possibly
  `docker-compose.ci.yml`.
- **Verify:** a PR run from a dependabot branch reaches integration success;
  quote the run id + job conclusions.
- **Order:** second (P2 bug; blocks trust in automated dependency updates).

### C. scaffold-fsl — docs/DX sync sweep remainder (P2)

- **Source:** bead `scaffold-fsl` (py.typed item already landed in `e147e56`).
- **Steps:** audit every doc against current reality: TECH_STACK.md rows vs
  installed versions; TOOLS_AND_TECH_STACK.md vs actual tooling; README quick
  start vs `make` targets; guides (DEVELOPMENT, EXTENDING, ADDING_NEW_FEATURES,
  CI_CD_SETUP, MIGRATION, TROUBLESHOOTING) vs post-Prometheus/post-vitest5
  state; AGENTS.md/CLAUDE.md command blocks vs real commands; Makefile targets
  vs compose services. Fix drift in place; record the swept-file list in the
  bead notes.
- **Files:** `docs/**`, `README.md`, `Makefile`, `AGENTS.md`, `CLAUDE.md`
  (carrier-file edits limited to hand-written sections; managed blocks untouched).
- **Verify:** `python3 scripts/verify_docs.py` exit 0; prettier + mdlint clean;
  spot-check three swept docs against live commands.
- **Order:** third.

### D. scaffold-krm — image pin policy decision (P3) → ADR-0003

- **Source:** bead `scaffold-krm`.
- **Steps:** inventory every image reference (`grep -rn "image:" docker-compose*.yml
infra/`); weigh tag-exact (readable, dependabot-updatable) vs `@sha256`
  (bit-identical reproduction, opaque, manual bump burden) against the goal's
  reproducibility mandate; decide; append ADR-0003 to `docs/adr/ADR.md` +
  index table; apply the decision consistently across compose files, CI override,
  and docs (if digests: add a documented refresh procedure).
- **Files:** `docker-compose.yml`, `docker-compose.ci.yml`, `docs/adr/ADR.md`,
  affected docs.
- **Verify:** grep shows zero image refs outside the decided form; ADR index
  lists 0003; docs verifier green.
- **Order:** fourth (decision gates item E's pinning work).

### E. Determinism hardening

- **Source:** goal objective step 6; baseline findings.
- **Steps:**
  1. Pin toolchain: confirm `.python-version`/`requires-python` alignment with
     CI's 3.12, `packageManager`/engines vs CI node 22; uv.lock + pnpm-lock
     committed and `--frozen` everywhere (already true in CI — verify locally).
  2. Remove machine-specific assumptions: mlflow host port →
     `${MLFLOW_HOST_PORT:-5001}` (default preserves today's behavior); sweep
     for absolute host paths in committed files.
  3. Lean images: inspect all 4 Dockerfiles — multi-stage, slim bases, no
     build tools in final stage, non-root USER in every final image; attack
     ml-service's 2.11GB (base choice, unused deps) and example-service's
     496MB. Record before/after sizes.
  4. One-command rebuild: `make up` from clean checkout must bring the full
     stack healthy; prove with a clean-export simulation (git archive to temp
     dir → build → up → ps healthy → down).
- **Files:** `docker-compose.yml`, `Makefile`, 4× `Dockerfile`, docs touched by
  any behavior change.
- **Verify:** clean-export rebuild script exits 0 with all services healthy;
  `docker images` shows reduced sizes; grep shows no host-absolute paths.
- **Order:** fifth.
- **Results (2026-12-11):** Toolchain pins verified aligned (`.python-version`
  3.12 = `requires-python` = CI; `packageManager` pnpm@11.17.0, engines ≥22 =
  `node:22.24.0-alpine` bases = CI node 22); both lockfiles tracked; `--frozen`
  everywhere. mlflow host port parameterized (`${MLFLOW_HOST_PORT:-5001}`);
  `.env.example` tracking URI corrected 5000→5001 to match the published port.
  All four final images non-root: nginx masters run as the `nginx` user (pid
  relocated to /tmp, `user` directive disabled, site on 8080 with the traefik
  label + healthcheck updated); python services restructured multi-stage with a
  dedicated uid-10001 `app` user. Image sizes before→after: example-service
  496MB→307MB, ml-service 2.11GB→1.1GB (uv binary + package cache excluded
  from the runtime stage; residual is the mlflow client tree), design-system
  109MB→111MB, ui-app 103MB→103MB. Latent regression found via cache
  invalidation and fixed: storybook 9 / MDX v3 rejects raw HTML comments, so
  `Introduction.mdx` failed indexing inside Docker while every existing gate
  stayed green — comment removed (MD033/MD041 already disabled in
  `.markdownlint-cli2.jsonc`) and `storybook-build` wired into
  `scripts/verify_all.sh` so the class fails at the local gate instead. Proof
  artifact: `scripts/clean-export-check.sh` (git archive HEAD → `compose up
-d --build --wait` → healthchecks + traefik endpoint probes → teardown).

### F. Guideline enforcement (linters/types enforce automatically)

- **Source:** goal objective step 7; baseline enforcement gaps.
- **Steps:** add mypy (workspace-wide, using the py.typed markers) to
  verify_all.sh and a CI stage; add yamllint, markdownlint-cli2, actionlint,
  zizmor stages to verify_all.sh so the battery covers every declared
  authority; document performance expectations derived from TECH_STACK.md
  (scrape interval, histogram buckets, health-wait budgets, measured build/test
  durations from battery logs) in the appropriate existing doc (likely
  QUALITY_REVIEW.md — extend, don't parallel).
- **Files:** `scripts/verify_all.sh`, `.github/workflows/ci.yml`,
  `pyproject.toml`/mypy config, `docs/QUALITY_REVIEW.md`.
- **Verify:** battery runs all stages green including the new ones; CI shows
  the new checks executing.
- **Order:** sixth.

### G. SDLC wiring (plan → implement → verify → review → record)

- **Source:** goal objective step 8.
- **Steps:** define the five stages concretely in `docs/QUALITY_REVIEW.md`
  (extend existing); make CI call the same stages the battery runs (single
  source of truth — the ci.yml header already claims this intent; unify it);
  each stage maps to commands in verify_all.sh; review stage = advisor/lens
  gate conventions; record stage = beads notes + ADR + decision log.
- **Files:** `docs/QUALITY_REVIEW.md`, `.github/workflows/ci.yml`,
  `scripts/verify_all.sh`.
- **Verify:** a scratch change pushed through the loop leaves beads notes,
  green CI, and a recorded verification quote (dogfooded on item F's own PR).
- **Order:** seventh.

### H. ADRs for every decision (interleaved; finalized after G)

- **Source:** goal objective step 9.
- **Steps:** ADR-0003 (pin policy, from D); ADR-0004 (authority matrix: which
  linters run where, from F); ADR-0005+ for any E/G decision that changes
  architecture-relevant behavior (e.g. image strategy); append each to
  `docs/adr/ADR.md` and the index table; accepted ADRs stay immutable.
- **Files:** `docs/adr/ADR.md`, `docs/adr/ADR_TEMPLATE.md` adherence.
- **Verify:** index table lists every new ADR; `verify_docs.py` green.
- **Order:** eighth.

### I. llms.txt + agentic docs expansion

- **Source:** goal objective step 10.
- **Steps:** create `/llms.txt` (root) listing key docs one line each in the
  contract's format — link text, target path in parentheses, colon, then a
  one-line description (example shape: Architecture entry pointing at
  `docs/architecture/TECH_STACK.md`); expand agentic docs until a cold reader
  can build: README quick start, DEVELOPMENT.md, EXTENDING.md,
  ADDING_NEW_FEATURES.md walkthroughs verified against real commands; add an
  llms.txt link-resolution check to verify_all.sh.
- **Files:** `llms.txt`, `README.md`, `docs/guides/*`, `scripts/verify_all.sh`.
- **Verify:** link-check script resolves every llms.txt entry; cold-build
  walkthrough executed once end-to-end and quoted.
- **Order:** ninth.

### J. g2h deferred children disposition

- **Source:** epic `scaffold-g2h` children.
- **Steps:** in-repo work: `b64` load-test suite (k6 or locust against
  example-service endpoints, wired as an opt-in target), `9z6` Storybook local
  serve target (Makefile/package.json), `6le` scoped compose-catalog slice
  (re-read bead notes for the intended scope first). Harness-side: `sn7`,
  `34o`, `6co` target `~/.pi`/`~/.agents` state — out of repo scope per goal
  boundaries; record stated reason + clearing trigger in each bead (deferred
  status stays valid with a trigger line).
- **Files:** per-bead; load tests under `services/example-service/` or a
  top-level `tests/load/` following REPO_STRUCTURE rules.
- **Verify:** each child closed with quoted evidence or carrying an explicit
  reason + trigger (`bd show` evidence).
- **Order:** tenth.

### K. Final battery + report

- **Source:** goal contract "Before you finish" + Output section.
- **Steps:** re-run every authority (yamllint, markdownlint-cli2, prettier,
  ruff ×2, mypy, pytest, actionlint, zizmor, docker build, llms.txt links,
  `scripts/verify_all.sh` full); confirm `bd list` shows no open bead without a
  stated reason; write `plan/2026-12-11_goal-mxj7wzp8-report.md` with the
  beads-closed table, diagnostic-disposition table, commit hashes + subjects,
  CI run IDs + conclusions, verification outputs, and unverified items with
  next steps; every figure anchored by same-session quoted output.
- **Files:** `plan/2026-12-11_goal-mxj7wzp8-report.md`.
- **Verify:** report committed; goal completion claimed only with the auditor's
  evidence standard met (quoted same-turn outputs throughout).
- **Order:** last.

---

## Diagnostic disposition policy (t3)

The 36 lens entries split into four classes; each gets a row in the final
report's disposition table with CLI-authority evidence quoted:

1. **Stale-pyright import-not-found** (main.py 25, metrics.py 4 + related lsp):
   marked false-positive with fresh-probe evidence (mypy Success; packages
   verified installed). No code change.
2. **Prettier-vs-yamllint conflict class** (ci.yml/compose comment spacing,
   jsonc trailing commas): formatter wins; yamllint `comments` rule disabled
   with written rationale in `.yamllint.yaml` (precedent recorded); marks
   carry the reason.
3. **Lens-runner-config divergence** (markdownlint on Introduction.mdx despite
   file-level disable): cli2 authoritative run is clean (0/47); lens's bundled
   runner does not load project config — documented, no churn.
4. **Genuine findings**: fixed in-place as discovered (baseline already found
   one: item A). Anything new gets fixed or carries a written reason.

## Constraints carried into every item

Green commits (battery + CI before push); linter silences need written config
rationale; lean multi-stage non-root images; extend existing conventions;
beads are the task source of truth; exact values only from same-session raw
output; no public-interface changes without an ADR.

## Execution log

### t9 — SDLC wiring (2026-12-11, complete)

- Delivered `docs/guides/SDLC.md`: the five stages (plan/implement/verify/
  review/record) with tools, artifacts, and enforcing gate each; a
  battery↔CI parity table (18 offline stages across the ci.yml
  python/frontend/authorities/docs/integration jobs; coverage-audit
  local-only, clean-export on demand); and five closed-loop rules.
  Registered as NAMED_DOC #40 in verify_docs.py; DEVELOPMENT.md
  quality-gates section synced; QUALITY_REVIEW.md carries the back-link and
  refreshed gate numbers.
- Deviation from item G's wording, recorded: the stage map lives in a
  dedicated guide (docs-layout convention) rather than by extending
  QUALITY_REVIEW.md; the two documents are cross-linked. Feeds item H's
  ADR sweep.
- Fixed the baseline's only failing stage: coverage-audit goal-file
  shadowing (active goals masked the archive carrying the coverage
  enumeration; scan is now active-first then newest-archive, gx4 guard
  unchanged).
- Verify (raw same-session quotes):
  - `summary.txt`: `RESULT: PASS (18 stages)`, rc=0 — artifacts at
    `~/.agents/verification/battery/goal-mxj7wzp8-t9-rerun`
    (run 2026-12-11T17:38:21Z).
  - `docs-verifier.log`: `Named docs: 40/40`, `Architecture docs: 3/3`,
    `Markdown files scanned: 59`, `Broken internal links: 0`, `RESULT: PASS`.
  - `coverage-audit.log`: `RESULT: PASS` (all five enumerated checks).
  - ci.yml invokes the same stages (quoted during this task; parity table
    in SDLC.md §parity). Commits 0028fa9, 069eea2.
- t12 final — scaffold-b64 (load-test suite) closed under this goal:
  `tests/load/locustfile.py` + `scripts/load-test.sh` + `make load-test`;
  locust pinned in `uv.lock` via the example-service optional extra
  `load` (`[project.optional-dependencies]`). The suite earned its keep
  on the first run: it exposed a genuine determinism defect — fresh
  volumes never ran migrations (no alembic step at container start), so
  every items endpoint 500'd (asyncpg UndefinedTableError) and a clean
  checkout did not reproduce a working stack. Fixed via migrate-first
  CMD in `services/example-service/Dockerfile`; verified tables
  (item, metric_sample, alembic_version) + JSON probes on all five
  endpoints, then a clean re-run: profile 20261211T180449Z — 1007
  requests, 0 failures, aggregate p95 5.9 ms / p99 10.2 ms at ~16.8
  req/s; artifacts archived at ~/.agents/verification/load/20261211T180449Z.
  Docs synced: TESTING.md load section, MIGRATION.md auto-migrate note,
  QUALITY_REVIEW limitation rewritten from "not measured" to measured-
  under-declared-profile with the quoted figures.
