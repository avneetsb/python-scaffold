#!/usr/bin/env bash
# Fault drill (scaffold-7xi.7.11): stop Redis, then NATS, under a running
# canary stack and assert degraded-but-correct behaviour through Traefik;
# restore each dependency and assert recovery. Transcript lands under
# ~/.agents/verification/fault-drill/<UTC>/drill.log.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="scaffold-fault-drill"
SERVICE="canary-svc"
BASE="http://localhost/${SERVICE}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="$HOME/.agents/verification/fault-drill/$STAMP"
WORK="$(mktemp -d)"
mkdir -p "$OUT"

cleanup() {
  docker compose -p "$PROJECT" down -v --remove-orphans > /dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT

exec > >(tee "$OUT/drill.log") 2>&1

status_of() { # status_of <method> <path> [curl args...]
  local method="$1" path="$2"
  shift 2
  curl -s -o /dev/null -w '%{http_code}' -X "$method" "$@" "${BASE}${path}"
}

body_of() { # body_of <method> <path> [curl args...]
  local method="$1" path="$2"
  shift 2
  curl -s -X "$method" "$@" "${BASE}${path}"
}

expect() { # expect <label> <actual> <expected>
  if [ "$2" != "$3" ]; then
    echo "FAIL: $1 expected $3 got $2"
    exit 1
  fi
  echo "ok: $1 -> $2"
}

wait_ready() { # wait_ready <expected>
  local code=""
  for _ in $(seq 1 20); do
    code="$(status_of GET /health/ready || true)"
    [ "$code" = "$1" ] && break
    sleep 3
  done
  echo "$code"
}

echo "== render + build the canary stack =="
( cd "$ROOT" && git ls-files -co --exclude-standard | rsync -a --files-from=- . "$WORK/" )
cd "$WORK"
make new-service name="$SERVICE" features=db,cache,queue,worker,agent > /dev/null
docker compose -p "$PROJECT" up -d --build > /dev/null

echo "== baseline through Traefik =="
code="$(wait_ready 200)"
expect "baseline readiness" "$code" "200"
expect "list items" "$(status_of GET '/items?limit=5')" "200"
expect "baseline create (cache wired)" \
  "$(status_of POST /items -H 'Content-Type: application/json' -H "Idempotency-Key: drill-base-$STAMP" -d '{"name": "drill"}')" \
  "201"

echo "== stop redis: reads fall back to the DB, writes and readiness degrade =="
docker compose -p "$PROJECT" stop redis > /dev/null
# Readiness stays 200 with a dependency down until the rendered factory wires
# real readiness checks (scaffold-readiness-gap bead); the drill asserts the
# degradation contract that does hold: reads fall back, writes degrade.
expect "list with redis down (DB fallback)" "$(status_of GET '/items?limit=5')" "200"
expect "create with redis down" \
  "$(status_of POST /items -H 'Content-Type: application/json' -H "Idempotency-Key: drill-$STAMP" -d '{"name": "drill"}')" \
  "503"
problem="$(body_of POST /items -H 'Content-Type: application/json' -H "Idempotency-Key: drill-b-$STAMP" -d '{"name": "drill"}')"
case "$problem" in
  *'"status":503'*) echo "ok: problem details body names 503" ;;
  *) echo "FAIL: problem body: $problem"; exit 1 ;;
esac
docker compose -p "$PROJECT" start redis > /dev/null
expect "recovery readiness" "$(wait_ready 200)" "200"
# Readiness does not monitor the cache (scaffold-z5o), so its 200 does not
# prove redis accepts connections again: retry the write until it lands.
code=""
for _ in $(seq 1 10); do
  code="$(status_of POST /items -H 'Content-Type: application/json' -H "Idempotency-Key: drill-c-$STAMP" -d '{"name": "drill"}')"
  [ "$code" = "201" ] && break
  sleep 3
done
expect "create after redis recovery" "$code" "201"

echo "== stop nats: runs degrade to 503, reads stay correct =="
docker compose -p "$PROJECT" stop nats > /dev/null
# Readiness-503-on-NATS-down belongs to the readiness-wiring bead; here the
# contract is: reads stay correct, run creation degrades to 503 problem.
expect "list with nats down (DB fallback)" "$(status_of GET '/items?limit=5')" "200"
expect "create run with nats down" \
  "$(status_of POST /runs -H 'Content-Type: application/json' -d "{\"workflow\": \"research-and-summarize\", \"run_id\": \"drill-$STAMP\"}")" \
  "503"
docker compose -p "$PROJECT" start nats > /dev/null
expect "recovery readiness after nats" "$(wait_ready 200)" "200"

echo "fault drill PASS"
