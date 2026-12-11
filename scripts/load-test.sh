#!/usr/bin/env bash
# Opt-in load profile runner for example-service (bead scaffold-b64).
# Requires the live stack (make up). Emits p50/p95/p99 report artifacts.
# Tunables (env): LOAD_HOST, LOAD_USERS, LOAD_SPAWN, LOAD_DURATION,
#                 LOAD_ARTIFACT_DIR
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOST="${LOAD_HOST:-http://localhost}"
USERS="${LOAD_USERS:-10}"
SPAWN="${LOAD_SPAWN:-5}"
DURATION="${LOAD_DURATION:-60s}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
if [ -n "${LOAD_ARTIFACT_DIR:-}" ]; then
  OUT="$LOAD_ARTIFACT_DIR"
else
  OUT="$HOME/.agents/verification/load/$STAMP"
fi

code="$(curl -s -o /dev/null -w '%{http_code}' "$HOST/api/health" || true)"
if [ "$code" != "200" ]; then
  echo "load-test: $HOST/api/health returned '$code' — start the stack first: make up" >&2
  exit 1
fi

mkdir -p "$OUT"
echo "load-test: host=$HOST users=$USERS spawn=$SPAWN duration=$DURATION artifacts=$OUT"
LOAD_ARTIFACT_DIR="$OUT" uv run --package example-service --extra load locust \
  -f "$REPO_ROOT/tests/load/locustfile.py" \
  --host "$HOST" \
  --users "$USERS" \
  --spawn-rate "$SPAWN" \
  --run-time "$DURATION" \
  --headless

echo "load-test: done; artifacts in $OUT"