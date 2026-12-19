# Coding standards

Conventions every component follows. The enforced structure is in
[REPO_STRUCTURE.md](../architecture/REPO_STRUCTURE.md); the rules below are how
code within it is written.

## Python

- **Workspace:** uv. **Lint + format:** ruff (100-char lines, double quotes).
- **Types:** type hints encouraged; mypy is configured (`warn_unused_ignores`,
  `no_implicit_optional`, etc.).
- **No IO at import** in `libs/` — side effects live behind explicit calls.
- **Async-first:** FastAPI + SQLAlchemy async + redis.asyncio + nats async.
- **Pooling is explicit** (rule 4): every pooled client takes a configured
  size; never rely on driver defaults.
- **Errors:** raise the shared `scaffold_core` exception types; services map
  them to JSON responses.

## Frontend

- **Workspace:** pnpm. **Lint:** ESLint (root flat config). **Format:**
  Prettier. **Types:** TypeScript strict (`tsconfig.base.json`).
- **Components:** consume `@scaffold/design-system`; never re-implement a
  token-backed primitive.
- **State:** local `useState` for scaffold scale; no global store needed.

## General

- **One component per function** (rule 1). Never a second DB/cache/queue/
  gateway/secrets-store/logging stack.
- **Shared code in `libs/`** (rule 3); services never duplicate helper logic.
- **Governed schema** (rule 5): ORM + Alembic only.
- **Async logging** (rule 6): never block the request path.
- **Event-driven side effects** (rule 7): fan-out writes go through the queue.
- **OpenAPI** (rule 8): every API is OpenAPI-compliant.
- **Graceful errors + edge cases** (rule 10): logging, edge-case handling,
  graceful errors, and a performance/accuracy review per task.

## Commit style

Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`,
`refactor:`). See [GIT_WORKFLOW.md](GIT_WORKFLOW.md).
