# Shared image recipe for every Python service (scaffold-ogp.3.2.3).
#
# Build args select the service:
#   SERVICE      workspace package and services/<SERVICE> directory
#   APP_FACTORY  uvicorn --factory target, e.g. example_service.main:create_app
#   PRE_START    optional shell step run before uvicorn (e.g. migrations)
#
# Build from the repository root (the uv workspace root is the build context).
FROM python:3.12.16-slim AS builder

COPY --from=ghcr.io/astral-sh/uv:0.11.31 /uv /usr/local/bin/uv

ARG SERVICE
WORKDIR /app
ENV UV_PROJECT_ENVIRONMENT=/app/.venv \
    UV_LINK_MODE=copy \
    PATH="/app/.venv/bin:$PATH"

# Workspace manifests first for layer caching; then libs and this service.
COPY pyproject.toml uv.lock ./
COPY libs ./libs
COPY services/${SERVICE} ./services/${SERVICE}

# Frozen first (reproducible path); if the copied lock predates a freshly
# rendered service member, fall back to a resolving sync so the feature
# libraries the fragments import are present in the image (scaffold-7xi.10.4).
RUN uv sync --frozen --no-dev --package ${SERVICE} || uv sync --no-dev --package ${SERVICE}

# --- Runtime stage: venv + sources only. Excludes the uv binary and the uv
# package cache (builder-local), and runs as a dedicated non-root user. ---
FROM python:3.12.16-slim
RUN groupadd -r app && useradd -r -g app -u 10001 app
ARG SERVICE
ARG APP_FACTORY
ARG PRE_START=""
WORKDIR /app
ENV UV_PROJECT_ENVIRONMENT=/app/.venv \
    PATH="/app/.venv/bin:$PATH" \
    SERVICE_NAME=${SERVICE} \
    APP_FACTORY=${APP_FACTORY} \
    PRE_START=${PRE_START}
# Allocator cap per the memory-baseline verdict (scaffold-7xi.6.2): glibc arena
# capping is measurably better for this workload inside a Linux container.
ENV MALLOC_ARENA_MAX=2
COPY --from=builder --chown=app:app /app /app
USER app
EXPOSE 8000
# PRE_START (if set) runs first and must be idempotent; the server then replaces
# the shell so signals reach uvicorn directly.
CMD ["sh", "-c", "if [ -n \"$PRE_START\" ]; then sh -c \"$PRE_START\"; fi; exec uvicorn --factory \"$APP_FACTORY\" --host 0.0.0.0 --port 8000 --workers ${UVICORN_WORKERS:-1} --limit-concurrency ${UVICORN_LIMIT_CONCURRENCY:-100} --timeout-graceful-shutdown ${UVICORN_GRACEFUL_SHUTDOWN_S:-20}"]
