# Tools and tech stack

The fixed stack and the tooling around it. Rationale lives in
[TECH_STACK.md](architecture/TECH_STACK.md); this page is the practical "what
do I use and why".

## Runtime stack

| Function         | Component                    | Docs                                                  |
| ---------------- | ---------------------------- | ----------------------------------------------------- |
| API              | FastAPI                      | [fastapi.tiangolo.com](https://fastapi.tiangolo.com/) |
| ORM + migrations | SQLAlchemy + Alembic         | [sqlalchemy.org](https://www.sqlalchemy.org/)         |
| Database         | PostgreSQL + TimescaleDB     | [timescale.com](https://www.timescale.com/)           |
| Cache            | Redis                        | [redis.io](https://redis.io/)                         |
| Queue            | NATS JetStream               | [docs.nats.io](https://docs.nats.io/)                 |
| Gateway          | Traefik                      | [traefik.io](https://traefik.io/)                     |
| Secrets          | OpenBao                      | [openbao.org](https://openbao.org/)                   |
| Logging          | Grafana Loki + Grafana       | [grafana.com](https://grafana.com/)                   |
| ML tracking      | MLflow                       | [mlflow.org](https://mlflow.org/)                     |
| UI               | React + TS + Vite + Tailwind | [react.dev](https://react.dev/)                       |

## Developer tooling

| Concern   | Python            | Frontend   |
| --------- | ----------------- | ---------- |
| Workspace | uv                | pnpm       |
| Lint      | ruff              | ESLint     |
| Format    | ruff format       | Prettier   |
| Types     | mypy (configured) | TypeScript |
| Tests     | pytest            | Vitest     |

## Task runner

`make help` lists the targets: `up`, `down`, `ps`, `logs`, `lint`, `format`,
`check`, `test`, `clean`.

## Orchestration

Docker Compose only — `docker compose up -d` (or `make up`) brings up the
whole stack. No Kubernetes, no Helm (out of scope by design).

See [REFERENCES.md](../REFERENCES.md) for the full list of projects and
standards.
