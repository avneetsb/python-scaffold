# API

The example service exposes a FastAPI application. Every endpoint is
OpenAPI-compliant; the schema is generated automatically and served at
`/openapi.json` (interactive docs at `/docs`).

## Base URL

Through Traefik (local): `http://localhost/api` — the `/api` prefix is stripped
before the request reaches the service. Directly (dev): `http://localhost:8000`.

## Endpoints
