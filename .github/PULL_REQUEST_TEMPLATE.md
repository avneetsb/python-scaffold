---
name: Pull request
about: Describe your pull request
---

## What changed

<!-- Briefly describe the change and the bead/issue it addresses. -->

Closes #

## Type of change

- [ ] feat — new functionality
- [ ] fix — bug fix
- [ ] docs — documentation
- [ ] chore — maintenance / tooling
- [ ] test — tests
- [ ] refactor — no behavior change

## Checklist

- [ ] I tracked this work in beads (`bd`), not a markdown TODO.
- [ ] Quality gates pass for every component I touched:
  - `ruff check .` && `ruff format --check .`
  - `uv run pytest -q`
  - `pnpm lint`
  - `pnpm --filter @scaffold/ui-app build` (if frontend)
- [ ] I followed the architecture rules (one component per function; shared
      code in `libs/`; explicit pooling; ORM + migrations for DB access).
- [ ] I updated the relevant docs (or noted why none were needed).
- [ ] No secrets, credentials, or real datasets are committed.

## Notes for reviewers

<!-- Anything unusual: trade-offs, follow-ups, verification evidence. -->
