# User guide

How to use python-scaffold once it is [installed](INSTALLATION.md).

## The stack at a glance

`make up` brings up the whole platform. Reachable through Traefik on
`http://localhost`:

| Route        | Service                          |
| ------------ | -------------------------------- |
| `/`          | ui-app (React SPA)               |
| `/api`       | example-service (FastAPI)        |
| `/ml`        | ml-service (training/inference)  |
| `/dashboard` | Traefik dashboard                |
| `/grafana`   | Grafana (admin/admin by default) |

## Example service

- API docs: `http://localhost/api/docs` (OpenAPI / Swagger UI).
- Try the endpoints: `GET /api/health`, `POST /api/items`, `POST /api/events`,
  `GET /api/metrics/samples`. See [API.md](../API.md).

## UI

Open `http://localhost/` for the SPA: Home (platform status), Items (CRUD),
Events (ingestion), ML (train/predict).

## Observability

- **Logs:** Grafana (`http://localhost/grafana`) → Explore → Loki datasource.
  Application logs ship asynchronously from every service.
- **ML:** the MLflow tracking UI (host port 5001) shows experiments and the
  model registry.

## Stopping

```bash
make down        # docker compose down
make clean       # remove caches/build artifacts
```
