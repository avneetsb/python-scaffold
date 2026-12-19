#!/usr/bin/env bash
# Fault drill: stop Redis, then NATS, under a running
# canary stack and assert degraded-but-correct behaviour; restore each
# dependency and assert recovery. Transcript lands under
# <repo>/.artifacts/verification/fault-drill/<UTC>/drill.log.
#
# Probes run in-container against the service loopback: host :80 POST probes
# proved unreliable on this machine (nginx 405 responder, tracked separately as
# the host-probe anomaly bead). The e2e canary uses the same medium.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="scaffold-fault-drill"
SERVICE="canary-svc"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="${PWD}/.artifacts/verification/fault-drill/$STAMP"
WORK="$(mktemp -d)"
mkdir -p "$OUT"

cleanup() {
  docker compose -p "$PROJECT" down -v --remove-orphans >/dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT

exec > >(tee "$OUT/drill.log") 2>&1

read -r -d '' PROBE_SRC <<'PYEOF' || true
import os
import urllib.error
import urllib.request

method = os.environ["DRILL_METHOD"]
path = os.environ["DRILL_PATH"]
headers = {}
for pair in filter(None, os.environ.get("DRILL_HDRS", "").split("|")):
    key, _, value = pair.partition(":")
    headers[key.strip()] = value.strip()
body = os.environ.get("DRILL_BODY") or None
request = urllib.request.Request(
    "http://127.0.0.1:8000" + path, data=body and body.encode(), headers=headers, method=method
)
try:
    with urllib.request.urlopen(request, timeout=15) as response:
        print(response.status)
        if os.environ.get("DRILL_MODE") == "body":
            print(response.read().decode())
except urllib.error.HTTPError as error:
    print(error.code)
    if os.environ.get("DRILL_MODE") == "body":
        print(error.read().decode())
PYEOF

probe() { # probe <mode> <method> <path> [hdr:val ...] [--body=<json>]
  local mode="$1" method="$2" path="$3"
  shift 3
  local hdrs="" body=""
  local arg
  for arg in "$@"; do
    case "$arg" in
    --body=*) body="${arg#--body=}" ;;
    *) hdrs="$hdrs|$arg" ;;
    esac
  done
  printf '%s' "$PROBE_SRC" | docker compose -p "$PROJECT" exec -T \
    -e DRILL_MODE="$mode" -e DRILL_METHOD="$method" -e DRILL_PATH="$path" \
    -e DRILL_HDRS="${hdrs#|}" -e DRILL_BODY="$body" "$SERVICE" python - 2>/dev/null
}

status_of() { # status_of <method> <path> [hdr:val ...] [--body=<json>]
  probe status "$@" | head -1
}

body_of() { # body_of <method> <path> ... -> response body only
  probe body "$@" | tail -n +2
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
(cd "$ROOT" && git ls-files -co --exclude-standard | rsync -a --files-from=- . "$WORK/")
cd "$WORK"
make new-service name="$SERVICE" features=db,cache,queue,worker,agent >/dev/null
docker compose -p "$PROJECT" up -d --build >/dev/null

echo "== baseline (in-container probes) =="
code="$(wait_ready 200)"
expect "baseline readiness" "$code" "200"
expect "list items" "$(status_of GET '/items?limit=5')" "200"
expect "baseline create (cache wired)" \
  "$(status_of POST /items 'Content-Type:application/json' "Idempotency-Key:drill-base-$STAMP" --body='{"name": "drill"}')" \
  "201"

echo "== stop redis: reads fall back to the DB, writes degrade =="
docker compose -p "$PROJECT" stop redis >/dev/null
expect "list with redis down (DB fallback)" "$(status_of GET '/items?limit=5')" "200"
expect "create with redis down" \
  "$(status_of POST /items 'Content-Type:application/json' "Idempotency-Key:drill-$STAMP" --body='{"name": "drill"}')" \
  "503"
problem="$(body_of POST /items 'Content-Type:application/json' "Idempotency-Key:drill-b-$STAMP" --body='{"name": "drill"}')"
case "$problem" in
*'"status":503'*) echo "ok: problem details body names 503" ;;
*)
  echo "FAIL: problem body: $problem"; exit 1
  ;;
esac
expect "readiness with redis down" "$(wait_ready 503)" "503"
docker compose -p "$PROJECT" start redis >/dev/null
expect "readiness after redis recovery" "$(wait_ready 200)" "200"
# Readiness monitors the cache; retry the write once anyway: a
# 200 readiness proves redis accepts connections, not that the pool is warm.
code=""
for _ in $(seq 1 10); do
  code="$(status_of POST /items 'Content-Type:application/json' "Idempotency-Key:drill-c-$STAMP" --body='{"name": "drill"}')"
  [ "$code" = "201" ] && break
  sleep 3
done
expect "create after redis recovery" "$code" "201"

echo "== stop nats: runs degrade to 503, reads stay correct =="
docker compose -p "$PROJECT" stop nats >/dev/null
expect "list with nats down (DB fallback)" "$(status_of GET '/items?limit=5')" "200"
expect "readiness with nats down" "$(wait_ready 503)" "503"
run_body="$(printf '{"workflow":"research-and-summarize","run_id":"drill-%s"}' "$STAMP")"
run_code="$(status_of POST /runs 'Content-Type:application/json' --body="$run_body")"
expect "create run with nats down" "$run_code" "503"
docker compose -p "$PROJECT" start nats >/dev/null
expect "recovery readiness after nats" "$(wait_ready 200)" "200"

echo "fault drill PASS"
