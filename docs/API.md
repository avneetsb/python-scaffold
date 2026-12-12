# API

The example service exposes a FastAPI application. Every endpoint is
OpenAPI-compliant; the schema is generated automatically and served at
`/openapi.json` (interactive docs at `/docs`).

## Base URL

Through Traefik (local): `http://localhost/api` — the `/api` prefix is stripped
before the request reaches the service. Directly (dev): `http://localhost:8000`.

## Endpoints

## example-service

Source: `services/example-service/openapi.json`

| Method | Path | Summary |
| --- | --- | --- |
| `POST` | `/events` | Ingest Event |
| `GET` | `/health` | Health |
| `GET` | `/items` | List Items |
| `POST` | `/items` | Create Item |
| `GET` | `/items/{item_id}` | Get Item |
| `PUT` | `/items/{item_id}` | Update Item |
| `DELETE` | `/items/{item_id}` | Delete Item |
| `GET` | `/metrics/samples` | List Samples |
| `POST` | `/metrics/samples` | Create Sample |

## ml-service

Source: `services/ml-service/openapi.json`

| Method | Path | Summary |
| --- | --- | --- |
| `GET` | `/health` | Health |
| `POST` | `/predict` | Predict |
| `POST` | `/train` | Train |

## workflow-service

Source: `services/workflow-service/openapi.json`

| Method | Path | Summary |
| --- | --- | --- |
| `GET` | `/health/live` | Live |
| `GET` | `/health/ready` | Ready |
| `GET` | `/ping` | Ping |
| `GET` | `/runs` | List Runs |
| `POST` | `/runs` | Create Run |
| `GET` | `/runs/{run_id}` | Get Run |
| `POST` | `/runs/{run_id}/approve` | Approve Step |
| `POST` | `/runs/{run_id}/cancel` | Cancel Run |
| `GET` | `/runs/{run_id}/events` | Stream Events |
