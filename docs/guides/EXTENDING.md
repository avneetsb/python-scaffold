# Extending

How to grow the scaffold. The enforced tree is in
[REPO_STRUCTURE.md](../architecture/REPO_STRUCTURE.md).

## Add a shared library

When 2+ services need the same helper:

1. Create `libs/scaffold-<area>/` with `pyproject.toml` (name
   `scaffold-<area>`, import `scaffold_<area>`) and a `src/` layout.
2. **No IO at import** — side effects behind explicit calls.
3. Add it to the root `pyproject.toml` dev group + `[tool.uv.sources]`
   (`workspace = true`).
4. Enforce pooling explicitly if it wraps a pooled client (rule 4).
5. Add tests; run `uv run pytest libs/scaffold-<area>`.

## Add a service

1. Create `services/<name>-service/` with `pyproject.toml`,
   `src/<name>_service/`, `tests/`, a `Dockerfile`, and (if DB-backed)
   `migrations/` + `alembic.ini`.
2. Consume the shared libs; do not duplicate helper logic.
3. Add a compose service in `docker-compose.yml` + a Traefik route.
4. Expose an OpenAPI-compliant API (rule 8).

## Add a frontend package

`frontend/` holds `design-system` (library) and `ui-app` (consumer). A new
package follows the same pnpm workspace pattern; neither hard-codes another's
internals.

## Change the stack

The stack is fixed (one component per function). Changing it — or adding a
second component of any function — requires an accepted
[ADR](../adr/ADR.md) and an [RFC](../rfc/RFC.md).

See [ADDING_NEW_FEATURES.md](ADDING_NEW_FEATURES.md) for the feature workflow.

## Create a new service

Run `make new-service name=<service>` (for example `make new-service name=widget-api`). The
generator renders `templates/service/` into `services/<service>/`, registers the package in the
root uv workspace (dev group and `tool.uv.sources`), adds its compose file to the root `include:`
list, and runs `uv lock`. Pass `--no-lock` through `python3 scripts/new_service.py <name> --no-lock`
to skip the lock step. The generated service passes ruff, mypy, and its own tests on creation
(`tests/test_new_service.py -k generated_passes`).
