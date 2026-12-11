# References

The scaffold is built on these open-source projects and standards. Each is the
single component for its function (architecture rule 1 — one component per
function).

## Core stack

- [FastAPI](https://fastapi.tiangolo.com/) — API framework (OpenAPI-compliant).
- [SQLAlchemy 2.0](https://www.sqlalchemy.org/) — ORM.
- [Alembic](https://alembic.sqlalchemy.org/) — database migrations.
- [PostgreSQL](https://www.postgresql.org/) + [TimescaleDB](https://www.timescale.com/) — relational database + time-series.
- [Redis](https://redis.io/) — cache.
- [NATS JetStream](https://docs.nats.io/nats-concepts/jetstream) — queue / event ingestion.
- [Traefik](https://traefik.io/) — ingress / egress gateway.
- [OpenBao](https://openbao.org/) — secrets store.
- [Grafana Loki](https://grafana.com/oss/loki/) + [Grafana](https://grafana.com/) — async logging + dashboards.
- [MLflow](https://mlflow.org/) — ML tracking + model registry.

## Frontend

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) — UI.
- [Vite](https://vite.dev/) — build tool.
- [Tailwind CSS](https://tailwindcss.com/) — utility CSS.
- [Storybook](https://storybook.js.org/) — component documentation.

## Tooling and standards

- [uv](https://docs.astral.sh/uv/) — Python workspace / packaging.
- [ruff](https://docs.astral.sh/ruff/) — Python lint + format.
- [pytest](https://docs.pytest.org/) — Python tests.
- [pnpm](https://pnpm.io/) — frontend workspace.
- [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/) — frontend lint + format.
- [Docker Compose](https://docs.docker.com/compose/) — orchestration (no Kubernetes).
- [beads](https://github.com/gastownhall/beads) — task ledger (`bd`); see its
  [sync-concepts](https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md).
- [Keep a Changelog](https://keepachangelog.com/) + [Semantic Versioning](https://semver.org/) — release documentation.
- [Contributor Covenant](https://www.contributor-covenant.org/) — code of conduct.
