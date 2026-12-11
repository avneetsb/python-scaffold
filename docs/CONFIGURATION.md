# Configuration

Configuration is environment-driven. Copy `.env.example` to `.env` and adjust;
every value has a sane local default in `docker-compose.yml`.

## Environment surface

See [`.env.example`](../.env.example) for the full documented surface. Key
groups:

- **Database:** `POSTGRES_HOST/PORT/USER/PASSWORD/DB`, `DATABASE_POOL_SIZE`,
  `DATABASE_MAX_OVERFLOW`.
- **Cache:** `REDIS_HOST/PORT/DB`, `REDIS_POOL_SIZE`.
- **Queue:** `NATS_URL`, `NATS_STREAM`, `QUEUE_CONSUMER_WORKERS`.
- **Secrets:** `OPENBAO_ADDR`, `OPENBAO_TOKEN`, `OPENBAO_MOUNT`.
- **Logging:** `LOKI_URL`, `LOG_LEVEL`.
- **ML:** `MLFLOW_TRACKING_URI`.
- **Ingress:** `TRAEFIK_API_INSECURE`, `TRAEFIK_ENTRYPOINT_WEB`.
- **Grafana:** `GRAFANA_USER`, `GRAFANA_ADMIN_PASSWORD`.

## Secrets (OpenBao)

Services read configuration and secrets from OpenBao at startup
(`scaffold-config`). In local dev, OpenBao runs in dev mode (auto-init +
auto-unseal, in-memory). Re-run `scripts/openbao-init.sh` after a restart.
**Never** commit real secrets — `.env` is gitignored.

## Pooling (rule 4)

Connection pooling is explicit and configured, never implicit: database,
cache, http, queue, and logging all take pool sizes from configuration
(`DATABASE_POOL_SIZE`, `REDIS_POOL_SIZE`, etc.). See
[CODING_STANDARDS](guides/CODING_STANDARDS.md).

## Per-service config

Each service reads its settings from the environment via its `config.py`
(`example_service.config`, `ml_service.config`). No secrets in images or code.
