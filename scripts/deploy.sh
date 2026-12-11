#!/usr/bin/env bash
# Deploy the prod profile to a single host (scaffold-ogp.9.3.2).
#
# Usage:
#   scripts/deploy.sh --dry-run            print the plan; touches nothing (the DoD)
#   HOST=<host> DEPLOY_CONFIRM=H1 scripts/deploy.sh   real run: HUMAN GATE H1 (host + SSH access)
#
# The real run refuses unless DEPLOY_CONFIRM=H1 is set by the operator, so no agent can deploy by
# accident. Steps: copy the compose files to the host, pull images, bring the stack up with --wait.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_DIR="${REMOTE_DIR:-/opt/scaffold}"
HOST="${HOST:-}"
DRY_RUN=0
if [ "${1:-}" = "--dry-run" ]; then DRY_RUN=1; fi

COMPOSE_FILES=(-f docker-compose.yml -f docker-compose.prod.yml)
PLAN=(
  "rsync docker-compose.yml docker-compose.prod.yml infra/ -> ${HOST:-<HOST>}:${REMOTE_DIR}/"
  "ssh ${HOST:-<HOST>} 'cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} pull'"
  "ssh ${HOST:-<HOST>} 'cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} up -d --wait'"
  "ssh ${HOST:-<HOST>} 'cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} ps'"
)

if [ "$DRY_RUN" -eq 1 ]; then
  echo "deploy plan (dry run, nothing executed):"
  for step in "${PLAN[@]}"; do echo "  - $step"; done
  echo "required before a real run: HOST set, ACME_EMAIL set in the host env, DEPLOY_CONFIRM=H1 (human gate)"
  exit 0
fi

if [ -z "$HOST" ]; then
  echo "deploy: HOST is required (e.g. HOST=prod-1.example.invalid)" >&2
  exit 2
fi
if [ "${DEPLOY_CONFIRM:-}" != "H1" ]; then
  echo "deploy: refusing a real run without DEPLOY_CONFIRM=H1 (human gate H1)" >&2
  exit 3
fi

cd "$ROOT"
rsync -az docker-compose.yml docker-compose.prod.yml infra/ "${HOST}:${REMOTE_DIR}/"
ssh -o BatchMode=yes "$HOST" "cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} pull"
ssh -o BatchMode=yes "$HOST" "cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} up -d --wait"
ssh -o BatchMode=yes "$HOST" "cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} ps"
