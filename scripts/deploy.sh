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
DEPLOY_LOG="${DEPLOY_LOG:-$HOME/.agents/deploy/releases.log}"
DRY_RUN=0
ROLLBACK=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --rollback) ROLLBACK=1 ;;
    *) echo "deploy: unknown argument $arg" >&2; exit 2 ;;
  esac
done

# The release log holds one "<commit> <utc-time>" line per successful deploy; rollback targets the
# entry before the last one (scaffold-ogp.9.3.3).
previous_release() {
  if [ ! -f "$DEPLOY_LOG" ]; then return 1; fi
  # Needs two entries: with one, the only entry is the current release, not a rollback target.
  if [ "$(wc -l < "$DEPLOY_LOG" | tr -d ' ')" -lt 2 ]; then return 1; fi
  tail -n 2 "$DEPLOY_LOG" | head -n 1 | awk '{print $1}'
}

COMPOSE_FILES=(-f docker-compose.yml -f docker-compose.prod.yml)
PLAN=(
  "rsync docker-compose.yml docker-compose.prod.yml infra/ -> ${HOST:-<HOST>}:${REMOTE_DIR}/"
  "ssh ${HOST:-<HOST>} 'cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} pull'"
  "ssh ${HOST:-<HOST>} 'cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} up -d --wait'"
  "ssh ${HOST:-<HOST>} 'cd ${REMOTE_DIR} && docker compose ${COMPOSE_FILES[*]} ps'"
)

if [ "$ROLLBACK" -eq 1 ]; then
  prev="$(previous_release || true)"
  if [ -z "$prev" ]; then
    if [ "$DRY_RUN" -eq 1 ]; then
      echo "rollback plan (dry run): no previous release recorded in $DEPLOY_LOG; nothing to roll back to"
      exit 0
    fi
    echo "deploy: no previous release recorded in $DEPLOY_LOG; refusing rollback" >&2
    exit 4
  fi
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "rollback plan (dry run, nothing executed): redeploy release $prev"
    echo "  - checkout $prev, then run the deploy steps below for that revision"
    exit 0
  fi
  if [ -z "$HOST" ] || [ "${DEPLOY_CONFIRM:-}" != "H1" ]; then
    echo "deploy: rollback refuses to run without HOST and DEPLOY_CONFIRM=H1 (human gate H1)" >&2
    exit 3
  fi
  echo "deploy: rolling back to $prev is a human-gated real run; perform it from the release checkout" >&2
  exit 5
fi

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
mkdir -p "$(dirname "$DEPLOY_LOG")"
echo "$(git rev-parse --short HEAD) $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> "$DEPLOY_LOG"
