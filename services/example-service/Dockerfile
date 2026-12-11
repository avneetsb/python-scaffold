# example-service — FastAPI boilerplate microservice (scaffold pattern proof).
FROM python:3.12.16-slim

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

EXPOSE 8000
CMD ["uvicorn", "--factory", "example_service.main:create_app", "--host", "0.0.0.0", "--port", "8000"]
