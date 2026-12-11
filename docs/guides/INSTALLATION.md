# Installation

## Prerequisites

- **Docker** + **Docker Compose** (the stack runs only via Compose).
- **uv** (Python workspace) — https://docs.astral.sh/uv/
- **pnpm** (frontend workspace) — https://pnpm.io/
- **Python 3.12+**, **Node 22+** (managed by uv / pnpm respectively).
- **bd** (beads CLI) for task tracking — see [AGENTS.md](../../AGENTS.md).

## Setup

```bash
# 1. Clone and enter
git clone <repo> python-scaffold && cd python-scaffold

# 2. Configure
cp .env.example .env        # review/adjust values (defaults work locally)

# 3. Bring up the stack
make up                     # docker compose up -d
make ps                     # confirm every service is healthy

# 4. Install dev dependencies
uv sync                     # Python workspace
pnpm install                # frontend workspace

# 5. Initialise dev secrets (OpenBao dev mode)
./scripts/openbao-init.sh
```

## Verify

```bash
curl -s http://localhost/api/health    # example-service via Traefik
curl -s http://localhost/ml/health     # ml-service via Traefik
curl -s http://localhost/              # ui-app SPA
```

## Troubleshooting install

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md). Common issues: port conflicts
(6379 and 5000 are handled — redis is internal, mlflow publishes on 5001), and
OpenBao needing re-init after a restart.

## Next

- [USAGE.md](USAGE.md) — run the example service end to end.
- [DEVELOPMENT.md](DEVELOPMENT.md) — develop against the scaffold.
