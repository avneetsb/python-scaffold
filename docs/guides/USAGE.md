# Usage

Task-oriented recipes for working with the scaffold.

## Run the example service end to end

```bash
make up && make ps
# create an item (writes to Postgres, caches in Redis)
curl -s -X POST http://localhost/api/items -H 'Content-Type: application/json' \
  -d '{"name":"demo","description":"hello"}'
# list (cache-aside read)
curl -s http://localhost/api/items
# ingest an event (NATS JetStream)
curl -s -X POST http://localhost/api/events -H 'Content-Type: application/json' \
  -d '{"type":"demo","payload":{"k":"v"}}'
# record + query a time-series metric (TimescaleDB hypertable)
curl -s -X POST http://localhost/api/metrics/samples -H 'Content-Type: application/json' \
  -d '{"name":"cpu","value":0.5}'
curl -s 'http://localhost/api/metrics/samples?name=cpu'
```

## Train and predict (ml-service)

```bash
curl -s -X POST http://localhost/ml/train -H 'Content-Type: application/json' \
  -d '{"n_samples":120,"epochs":200}'
curl -s -X POST http://localhost/ml/predict -H 'Content-Type: application/json' \
  -d '{"x":3}'
```

## View logs

Grafana → Explore → Loki. Or `docker compose logs -f example-service`.

## Migrations

```bash
cd services/example-service
DATABASE_URL=postgresql+asyncpg://... uv run alembic upgrade head
```

See [MIGRATION.md](MIGRATION.md).
