# Usage

## The stack at a glance

`make up` brings up the whole platform. Reachable through Traefik on
`http://localhost`:

| Route        | Service                          |
| ------------ | -------------------------------- |
| `/`          | ui-app (React SPA)               |
| `/<service>` | generated service (FastAPI)      |
| `/dashboard` | Traefik dashboard                |
| `/grafana`   | Grafana (admin/admin by default) |

## Generated service

Generate one with `make new-service name=demo` (see the README quick start),
then:

- API docs: `http://localhost/demo/docs` (OpenAPI / Swagger UI).
- Try the endpoints: `GET /demo/ping`, `POST /demo/items` (Idempotency-Key
  header required), `GET /demo/items`. See [API.md](../API.md).

## UI

Open `http://localhost/` for the showcase page: the design-system component
catalog rendered through ui-app.

## Observability

- **Logs:** Grafana (`http://localhost/grafana`) → Explore → Loki datasource.
  Application logs ship asynchronously from every service.
- **Metrics:** Prometheus (`http://localhost:9090`) scrapes every generated
  service; Grafana visualizes them (`make metrics` prints the URLs).

## Stopping

```bash
make down        # docker compose down
make clean       # remove caches/build artifacts
```

Task-oriented recipes for working with the scaffold.

## Run a generated service end to end

```bash
make new-service name=demo features=cache  # idempotent create needs the cache resource;
                                           # add db,queue,worker,agent as needed
make up && make ps
# idempotent create: retrying the same key and body replays the stored response
curl -s -X POST http://localhost/demo/items \
  -H 'Content-Type: application/json' -H 'Idempotency-Key: k1' \
  -d '{"name":"demo"}'
# keyset-paginated list (opaque cursor)
curl -s 'http://localhost/demo/items?limit=10'
# liveness and metrics
curl -s http://localhost/demo/health/live
curl -s http://localhost/demo/metrics | head -5
```

## View logs

Grafana → Explore → Loki. Or `docker compose logs -f demo`.

## Migrations

```bash
cd services/demo   # a generated service with the db feature
DATABASE_URL=postgresql+asyncpg://... uv run alembic upgrade head
```

See [MIGRATION.md](MIGRATION.md).
