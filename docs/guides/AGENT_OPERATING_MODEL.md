# Agent operating model

How agents work in this repository: which artifacts they read, what they may change, how a
change is proven, and where the record lives. It is a guide, not a specification. The rules it
depends on are in [AGENTS.md](../../AGENTS.md), [SDLC](SDLC.md) and
[Definition of Done](DEFINITION_OF_DONE.md).

## Roles

- **Human operator**: owns scope, approves irreversible actions (pushes, deploys, real API keys,
  deleting data) and the release gates in the plan. Agents never perform those.
- **Agent**: claims one tracked unit of work at a time, changes code and docs inside the
  repository, runs the verifier for that unit, and records the result. It does not widen scope on
  its own.

## Where work is tracked

- Tasks, dependencies and status live in **beads** (`bd`). Use `bd ready`, `bd update --claim`
  and `bd close <id> --reason "<verified output>"`. A markdown TODO list is not a tracker.
- The phased plan lives in `plan/`. Each leaf bead names its Definition of Done, a command that
  proves it.
- Decisions with lasting effect are recorded as ADRs in `docs/adr/ADR.md`.

## The loop for one unit of work

1. Claim the bead and read its Definition of Done.
2. Write the verifier first, so it fails for the right reason.
3. Make the smallest change that turns it green.
4. Run the change's gates: formatter, linter, type checker, and the focused tests.
5. Commit the unit as one conventional commit. Close the bead with the verifier output quoted.
6. Fast-forward `main` to the feature branch so `main` always carries all merged code.

A unit is not done on the agent's say-so. It is done when its verifier, run in the same turn,
prints the success it names.

## What an agent may change

- Code and documentation inside the repository, on the working branch.
- Generated output only through its generator (`make new-service`), and then in a separate
  commit from any hand edit.
- Configuration that the repository owns (`pyproject.toml`, `pyrightconfig.json`,
  `docker-compose.yml`, `infra/`), when a unit needs it, with the reason stated in the commit.

It may not, without an explicit human instruction: push to a remote, create a pull request,
spend money, use a credential that is not already configured, run a live model or deploy, or
bypass a hook with `--no-verify`.

## Quality gates

The gates are the same locally and in CI. `make check` runs lint and format checks;
`make test` runs the test suites; `make eval` replays the offline agent eval cases. The
per-unit gates are listed in the Definition of Done catalog. A failing gate is a blocker: fix
it or record it on the bead, and do not continue past it.

## Analyzers and their limits

Editor and LSP analyzers flag problems that the project's own tools do not. When they disagree
with `ruff`, `mypy`, `pyright` (configured by `pyrightconfig.json`) or the test suite, the
project tools decide, and the disagreement is recorded. An analyzer that cannot resolve an
import because it runs without the project environment is an environment finding, not a code
defect.

## Skills

Skills are short, checked instructions in `.agents/skills/<name>/SKILL.md`. `scripts/check_skills.py`
fails when a skill names a `make` target or `scripts/` path that does not exist, so a skill
cannot send an agent to a command that is not there.

## Records and memory

- Beads holds what is in flight and what is closed, with the evidence for each closure.
- ADRs hold decisions; the plan holds intent; the commit history holds what changed.
- Project memory tools may hold cross-session facts. They never replace the repository as the
  source of truth.

[Back to the documentation hub](../README.md)
