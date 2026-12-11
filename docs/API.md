# API

The example service exposes a FastAPI application. Every endpoint is
OpenAPI-compliant; the schema is generated automatically and served at
`/openapi.json` (interactive docs at `/docs`).

## Base URL

Through Traefik (local): `http://localhost/api` — the `/api` prefix is stripped
before the request reaches the service. Directly (dev): `http://localhost:8000`.

## Endpoints

### Health

`GET /health` — liveness + dependency health. Returns `{"status": "ok" |
"degraded", "checks": {...}}`. Never raises; reports degraded instead.

### Items (CRUD, cache-aside)

- `GET /items` — list items (cached in Redis with an explicit TTL).
- `POST /items` — create an item (`{"name": ..., "description": ...}`); 409 on
  duplicate name.
- `GET /items/{id}` — fetch one; 404 if missing.
- `PUT /items/{id}` — update; 404 if missing, 409 on name clash.
- `DELETE /items/{id}` — delete; 204, 404 if missing.

### Events (JetStream ingestion)

`POST /events` — publish an event (`{"type": ..., "payload": {...}}`) to NATS
JetStream; returns `{"accepted": true, "sequence": N}`. 503 if the queue is
unavailable.

### Metrics (time-series)

- `POST /metrics/samples` — record a sample (`{"name": ..., "value": ...,
  "tags": ...}`); stored in a TimescaleDB hypertable.
- `GET /metrics/samples` — query samples (newest first; optional `name`,
  `since`, `limit`).

## Errors

Every failure mode returns a JSON body (`{"error": ..., "detail": ...}`): 404
not found, 409 conflict, 422 validation, 503 dependency unavailable, 500
internal. See [TROUBLESHOOTING](guides/TROUBLESHOOTING.md).

## ml-service API

`ml-service` exposes `POST /train`, `POST /predict`, and `GET /health` through
the `/ml` Traefik route — a training/inference skeleton wired to MLflow (no
real models or datasets). See [CONFIGURATION](CONFIGURATION.md) for its
environment surface.
