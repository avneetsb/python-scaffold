# Ports, ingress and egress

All north-south traffic enters through Traefik; containers reach each other over the
`scaffold` bridge network by service name, and host port publishing exists for direct
access and debugging only. The route table users see lives in [Usage](USAGE.md).

## Published ports (local dev)

The base file publishes only Traefik's port 80. Every other host port is in
`docker-compose.dev.yml`, which `make up` applies, and each one is bound to `127.0.0.1`
so it is reachable only from this machine.

| Host port | Service    | Purpose                                      |
| --------- | ---------- | -------------------------------------------- |
| 80        | traefik    | web ingress (base file)                      |
| 8080      | traefik    | API and dashboard (dev overlay)              |
| 5432      | postgres   | direct database access (dev overlay)         |
| 4222/8222 | nats       | client and monitoring (dev overlay)          |
| 8200      | openbao    | secrets API (dev overlay)                    |
| 3100      | loki       | log ingestion and query (dev overlay)        |
| 3000      | grafana    | dashboards (dev overlay)                     |
| 9090      | prometheus | metrics (dev overlay)                        |
| 5001      | mlflow     | experiment tracking UI and API (dev overlay) |

Redis publishes nothing: host port 6379 is occupied by a host redis-server, so the
container is internal only and services reach it at `redis:6379` on the network. The
production profile adds 443 for Traefik and publishes nothing else.

## Ingress: Traefik routers by label

Traefik discovers services by container label (`exposedByDefault: false`, provider
network `scaffold`), so a router exists only where labels declare one. A generated
service carries (rendered from its template):

- `traefik.http.routers.<pkg>.rule=PathPrefix(/<service>)` — the public route,
- `traefik.http.services.<pkg>.loadbalancer.server.port=8000` — the container port,
- `traefik.http.middlewares.<pkg>-strip.stripprefix.prefixes=/<service>` plus the
  router middleware reference — the service sees unprefixed paths.

The ui-app claims the catch-all `PathPrefix(/)` with `priority: 10` on port 8080.
Entrypoints: `web` :80, `traefik` :8080 (dashboard + API, insecure in dev), and `ping`
:8082 for the container healthcheck.

## Adding a route

Generate the service with its features — the label block renders with it — then
`make up`. The API is reachable at `http://localhost/<service>`, with OpenAPI docs at
`http://localhost/<service>/docs` ([Usage](USAGE.md)). To change the routing of an
existing service, edit the label block in `services/<name>/compose.yml` and recreate
that container; do not hand-copy another service's labels wholesale.

## Egress

Containers never need published ports to talk to each other: `postgres:5432`,
`redis:6379`, `nats:4222`, `openbao:8200` and `loki:3100` resolve on the `scaffold`
network — the generated compose fragments wire them as `DATABASE_URL`, `REDIS_URL` and
`NATS_URL`. Outbound HTTP from a service goes through the shared http lib, which
carries the correlation id; any URL a user or a model can influence must pass the SSRF
guard in `scaffold_agent.ssrf` ([Application security](SECURITY.md)).

## Production ingress

The prod overlay switches the static config to `infra/traefik/traefik.prod.yml`:
dashboard and API off, `websecure` on :443 with an 80→https redirect, and Let's
Encrypt via the HTTP challenge (email from `ACME_EMAIL`; Traefik static files do not
expand env vars, so the compose file passes it). Certificates persist in `acme-data`.

## Port conflicts

`make ps` plus `docker compose logs <svc>` shows what failed. When a host port is
taken, republish on a free one in `docker-compose.yml` and `make up` again, or make
the service internal the way redis is. [Troubleshooting](TROUBLESHOOTING.md) has the
runbook; the compose header records the 6379 constraint discovered via `lsof`.
