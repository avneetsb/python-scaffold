# SDLC — plan, implement, verify, review, record

The scaffold's software development lifecycle as one map: every stage names
its tools, its durable artifact, and the gate that enforces it. Guides stay
task-focused; this page is the spine that ties them together. Feature-level
flow lives in [ADDING_NEW_FEATURES.md](ADDING_NEW_FEATURES.md); branch and
commit rules in [GIT_WORKFLOW.md](GIT_WORKFLOW.md); test strategy in
[TESTING.md](TESTING.md); releases in [RELEASE_PROCESS.md](RELEASE_PROCESS.md).

## Stage map

| Stage     | What happens                                                                                                                                                                  | Tools / artifact                                                                             | Enforced by                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Plan      | Issue per change, with its verification command written before work starts; ADR per irreversible decision                                                                     | Issue tracker; [ADR](../adr/ADR.md) + [template](../adr/ADR_TEMPLATE.md)                     | Process discipline; templates verified by `docs-verifier`                                        |
| Implement | One component per function; shared code in `libs/`; explicit pooling; ORM + Alembic for schema; libs before services                                                          | Branch per [GIT_WORKFLOW.md](GIT_WORKFLOW.md); conventional commits                          | `ruff-check`, `ruff-format`, `eslint`, `prettier`, `tsc-*` stages; CI `python` + `frontend` jobs |
| Verify    | Single battery over the whole repo; integration tier against a live stack; clean-export proof on demand                                                                       | `scripts/verify_all.sh` (`make verify`, `make verify-full`); `scripts/clean-export-check.sh` | The battery itself — all 18 offline stages; CI `integration` job                                 |
| Review    | PR checklist referencing the gates; workflow changes read through zizmor/actionlint output; dependency changes through pip-audit/pnpm audit and the 7-day dependabot cooldown | [PR template](../../.github/PULL_REQUEST_TEMPLATE.md); `.github/dependabot.yml`              | CI `authorities` job + audit steps; reviewer sign-off                                            |
| Record    | Close the issue quoting its verification; sync touched docs; ADR + index for decisions; CHANGELOG for user-visible change                                                     | [QUALITY_REVIEW.md](../QUALITY_REVIEW.md); [CHANGELOG](../../CHANGELOG.md)                   | `docs-verifier` stage + CI `docs` job; completion gate                                           |

## Battery ↔ CI parity

`scripts/verify_all.sh` is the single definition of the offline battery
(`make verify`; `make verify-full` adds `RUN_INTEGRATION=1` pytest). CI runs
the same stages — `.github/workflows/ci.yml` jobs `python`, `frontend`,
`authorities`, and `docs` mirror them; the `integration` job brings up
postgres/redis/nats selectively and runs the integration tier. One stage is
deliberately not in CI:

- `clean-export-check.sh` rebuilds every image from a `git archive` of HEAD —
  expensive, so it runs on demand as the determinism proof, not per push.

| Battery stage                                                                                                       | CI job        |
| ------------------------------------------------------------------------------------------------------------------- | ------------- |
| ruff-check, ruff-format, pytest-unit, mypy                                                                          | `python`      |
| eslint, prettier, tsc-design-system, tsc-ui-app, vitest-design-system, vitest-ui-app, storybook-build, markdownlint | `frontend`    |
| yamllint, actionlint, zizmor, shellcheck                                                                            | `authorities` |
| docs-verifier                                                                                                       | `docs`        |
| pytest-integration (`--full`)                                                                                       | `integration` |

## Rules that make the loop closed

1. No work starts without a bead whose notes carry the verification command
   that will prove it done.
2. No completion claim without the check re-executed in the same turn and the
   output quoted in the bead notes or PR.
3. No merge with a red battery stage; a tool refusal is a blocker to record,
   never a `--no-verify` to bypass.
4. Every decision that is expensive to reverse lands as an ADR linked from
   [the index](../adr/ADR.md) — including tooling-policy reversals.
5. Docs are part of the change: the verifier's named-docs set grows with the
   project, and stale claims are defects like any other.
