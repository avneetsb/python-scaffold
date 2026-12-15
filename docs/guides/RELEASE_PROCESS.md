# Release process

python-scaffold follows [Semantic Versioning](https://semver.org/) and
[Keep a Changelog](https://keepachangelog.com/) conventions.

## Versioning

- **MAJOR** — incompatible changes to the scaffold's contract (stack, rules).
- **MINOR** — new components/libraries/docs, backward-compatible.
- **PATCH** — fixes, no contract change.

The scaffold is pre-1.0; breaking changes may land in MINOR until 1.0.

## Steps

1. **Freeze** — ensure `make check`, `make test`, and the compose end-to-end
   run are green.
2. **Changelog** — move `[Unreleased]` entries in
   [CHANGELOG.md](../../CHANGELOG.md) under a new `## [x.y.z] - YYYY-MM-DD`
   heading.
3. **Version** — bump the version in the root manifests (`pyproject.toml`,
   `package.json`, and each package).
4. **Tag** — `git tag -a vX.Y.Z -m "vX.Y.Z"` locally; pushing the tag is an owner
   action (human gate — see the `release` skill in `.agents/skills/release/SKILL.md`).
5. **Record** — note the release in the beads ledger (a `decision`/`chore`
   bead) and update [ROADMAP.md](../../ROADMAP.md).

## Pre-release checks

```bash
make check && make test                  # lint + format + tests
docker compose up -d --build && make ps  # stack builds + healthy
```

See [CI_CD_SETUP.md](CI_CD_SETUP.md) for automating these gates and
[GIT_WORKFLOW.md](GIT_WORKFLOW.md) for branching/commit conventions.
