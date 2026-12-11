# CI/CD setup

The scaffold's quality gates run in CI. `.github/workflows/ci.yml` is wired
with four jobs — `python`, `frontend`, `docs`, `integration` — on every push
to `main` and pull request. All action refs are pinned to full commit SHAs
with `# vN` version comments, and the workflow runs with `contents: read`
least privilege.

## Gates

Every component has lint + format + tests; CI runs them on push/PR.

### Python

```bash
uv sync
ruff check .
ruff format --check .
uv run pytest -q            # unit tests (integration opt-in)
```

### Frontend

```bash
pnpm install
pnpm lint
pnpm --filter @scaffold/design-system build
pnpm --filter @scaffold/design-system storybook:build
pnpm --filter @scaffold/ui-app build
pnpm --filter @scaffold/ui-app test
pnpm format:check                             # prettier gate
pnpm audit --audit-level=high                  # supply-chain gate (hard)
```

### Stack (end-to-end)

```bash
docker compose up -d --build
make ps                     # all services healthy
# smoke: /api/health, /ml/health, / (SPA)
```

## Current pipeline

`ci.yml` runs four jobs on push to `main` and on pull requests:

- **`python`** — `uv sync --frozen` → ruff check → ruff format --check →
  pytest → pip-audit
- **`frontend`** — design-system build → pnpm audit (high+) → eslint →
  prettier → typechecks ×2 → vitest ×2
- **`docs`** — `scripts/verify_docs.py` structural verifier
- **`integration`** — selective compose bring-up (postgres/redis/nats) →
  failure-tolerant health wait (36×5 s budget) → `RUN_INTEGRATION=1` pytest →
  teardown

`uv.lock` and `pnpm-lock.yaml` are installed frozen everywhere. The component
coverage audit (`scripts/audit_component_coverage.py`) stays local-only: it
reads `.pi/goals/`, which is gitignored.

## Supply-chain audits

Two CI gates keep dependencies honest:

- **pip-audit** (python job): scans the uv workspace against PyPI advisories.
  Unpublished workspace members print "Dependency not found" lines by design;
  the exit code governs (verified locally 2026-12-11: exit 0, no vulnerable
  third-party deps).
- **pnpm audit** (frontend job): `--audit-level=high` is a hard gate since
  scaffold-jga — any high+ advisory fails CI. Residual dev-only moderates live
  in the Storybook transitive chain (`@vitest/mocker` via csf-plugin,
  `glob`/`minimatch` via the react-docgen plugin); the no-fix justification is
  recorded in bead `scaffold-jga`. Re-check when those upstreams ship patched
  majors.

## Dependabot

`.github/dependabot.yml` keeps three ecosystems fresh on a weekly Monday
schedule: `github-actions` (refs pinned to full SHAs with `# vN` comments,
which dependabot reads as the current version), `npm` (root workspace,
`pnpm-lock.yaml` lockfileVersion 9.0) and `uv` (`pyproject.toml` + `uv.lock`).

Cooldowns: `default-days: 7` everywhere (exceeds Dependabot's blanket 3-day
implicit cooldown and satisfies zizmor's `dependabot-cooldown` minimum);
per-semver classes (major 30 d, minor/patch 7 d) apply to npm and uv only —
github-actions does not support them. Security updates are never delayed by
cooldown. Known upstream gap: some uv flows remain broken (astral-sh/uv#2512).

## Branch protection

`main` uses classic branch protection requiring the four CI status checks
(`python`, `frontend`, `docs`, `integration`), verified via
`gh api repos/avneetsb/python-scaffold/branches/main/protection`. Solo-DX
decision (scaffold-46z): `restrict_pushes` stays off — direct pushes are
allowed, checks gate PRs; `enforce_admins` is off. Reversible via the
protection DELETE API.

## Notes

- Integration tests are opt-in locally (`RUN_INTEGRATION=1`) and need the live
  stack; CI runs them in the dedicated `integration` job against a selective
  compose bring-up, never inside the unit jobs.
- Secrets in CI are dev-only (OpenBao dev mode); never use real credentials.
- See [TESTING.md](TESTING.md) and [RELEASE_PROCESS.md](RELEASE_PROCESS.md).
