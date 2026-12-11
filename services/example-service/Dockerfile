# example-service — FastAPI boilerplate microservice (scaffold pattern proof).
FROM python:3.12.16-slim AS builder

COPY --from=ghcr.io/astral-sh/uv:0.11.31 /uv /usr/local/bin/uv

WORKDIR /app
ENV UV_PROJECT_ENVIRONMENT=/app/.venv \
    UV_LINK_MODE=copy \
    PATH="/app/.venv/bin:$PATH"

# Workspace manifests first for layer caching; then libs and this service.
COPY pyproject.toml uv.lock ./
COPY libs ./libs
COPY services/example-service ./services/example-service

RUN uv sync --frozen --no-dev --package example-service

# --- Runtime stage: venv + sources only. Excludes the uv binary and the
# uv package cache (builder-local), runs as a dedicated non-root user. ---
FROM python:3.12.16-slim
RUN groupadd -r app && useradd -r -g app -u 10001 app
WORKDIR /app
ENV UV_PROJECT_ENVIRONMENT=/app/.venv \
    PATH="/app/.venv/bin:$PATH"
COPY --from=builder --chown=app:app /app /app
USER app
EXPOSE 8000
# Migrate-first startup: a fresh volume gets its governed schema automatically;
# alembic upgrade head is a no-op when already current (single-replica dev stack).
CMD ["sh", "-c", "alembic -c /app/services/example-service/alembic.ini upgrade head && exec uvicorn --factory example_service.main:create_app --host 0.0.0.0 --port 8000 --workers ${UVICORN_WORKERS:-1} --limit-concurrency ${UVICORN_LIMIT_CONCURRENCY:-100} --timeout-graceful-shutdown ${UVICORN_GRACEFUL_SHUTDOWN_S:-20}"]
