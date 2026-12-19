#!/usr/bin/env bash
# Soak the canary stack: drive the canary locust profile continuously for
# SOAK_DURATION (default 30m) while sampling the service container's RSS every
# minute with `docker stats`. Fail when RSS grows more than SOAK_MAX_GROWTH
# percent (default 15) measured after a SOAK_WARMUP (default 5m) warm-up window,
# so JIT/startup allocation cannot mask a real leak, AND when final RSS exceeds
# SOAK_MAX_RSS_FRACTION (default 0.75) of the container memory limit, which is
# the edge that actually threatens OOM. The 15% relative budget is the measured
# steady state (~0.45 MiB/min under load, ~0.33 idle) recorded in the memory baseline;
# a true leak or pool exhaustion is orders of magnitude steeper. Samples and a
# summary land in <repo>/.artifacts/verification/soak/<UTC>/.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOST="${LOAD_HOST:-http://localhost}"
SERVICE="${LOAD_SERVICE:-canary-svc}"
DURATION="${SOAK_DURATION:-1800}"
WARMUP="${SOAK_WARMUP:-300}"
MAX_GROWTH="${SOAK_MAX_GROWTH:-15}"
FRACTION="${SOAK_MAX_RSS_FRACTION:-0.75}"
USERS="${LOAD_USERS:-10}"
SPAWN="${LOAD_SPAWN:-5}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
if [ -n "${SOAK_ARTIFACT_DIR:-}" ]; then
  OUT="$SOAK_ARTIFACT_DIR"
else
  OUT="${PWD}/.artifacts/verification/soak/$STAMP"
fi

code="$(curl -s -o /dev/null -w '%{http_code}' "$HOST/$SERVICE/health/live" || true)"
if [ "$code" != "200" ]; then
  echo "soak: $HOST/$SERVICE/health/live returned '$code' — start the stack first" >&2
  exit 1
fi

CIDS="$(docker ps --filter "label=com.docker.compose.service=$SERVICE" \
  --filter status=running -q || true)"
if [ -z "$CIDS" ]; then
  echo "soak: no running container for service '$SERVICE' found — start the stack first" >&2
  exit 1
fi
CID_COUNT="$(printf '%s\n' "$CIDS" | wc -l | tr -d ' ')"
if [ "$CID_COUNT" != "1" ]; then
  echo "soak: $CID_COUNT running containers match '$SERVICE'; soak expects exactly one" >&2
  exit 1
fi
CID="$(printf '%s\n' "$CIDS" | head -1)"
MEM_LIMIT="$(docker inspect -f '{{.HostConfig.Memory}}' "$CID" 2>/dev/null || echo 0)"

mkdir -p "$OUT"
SAMPLES="$OUT/samples.csv"
echo "epoch,rss_bytes" >"$SAMPLES"

echo "soak: service=$SERVICE host=$HOST duration=${DURATION}s warmup=${WARMUP}s max_growth=${MAX_GROWTH}% container=$CID"

uv run --with locust locust \
  -f "$ROOT/tests/load/locustfile_canary.py" \
  --host "$HOST" \
  --users "$USERS" \
  --spawn-rate "$SPAWN" \
  --run-time "${DURATION}s" \
  --headless >"$OUT/locust.log" 2>&1 &
LOCUST_PID=$!
trap 'kill "$LOCUST_PID" 2>/dev/null || true' EXIT

MINUTES=$((DURATION / 60))
for _ in $(seq 1 "$MINUTES"); do
  sleep 60
  NOW="$(date +%s)"
  RSS="$(docker stats --no-stream --format '{{.MemUsage}}' "$CID" |
    awk '{v = $1 + 0; u = $1; sub(/[0-9.]+/, "", u);
         if (u == "GiB") v *= 1073741824; else if (u == "MiB") v *= 1048576;
         else if (u == "KiB") v *= 1024; printf "%.0f", v}')"
  echo "$NOW,$RSS" >>"$SAMPLES"
done

wait "$LOCUST_PID" || true
trap - EXIT

python3 - "$SAMPLES" "$OUT/summary.md" "$WARMUP" "$MAX_GROWTH" "$MEM_LIMIT" "$FRACTION" <<'PY'
import sys

samples_path, summary_path, warmup_s, max_growth = sys.argv[1:5]
mem_limit = float(sys.argv[5])
fraction = float(sys.argv[6])
warmup = float(warmup_s)
max_growth = float(max_growth)

rows = []
with open(samples_path, encoding="utf-8") as handle:
    next(handle)
    for line in handle:
        epoch, rss = line.strip().split(",")
        rows.append((int(epoch), int(rss)))

if len(rows) < 3:
    print(f"soak: only {len(rows)} samples collected; cannot evaluate growth", file=sys.stderr)
    sys.exit(1)

load_start = rows[0][0] - 60  # the first sample lands one minute after load start
post = [r for r in rows if r[0] - load_start >= warmup]
if not post:
    print("soak: no samples after the warm-up window", file=sys.stderr)
    sys.exit(1)
baseline = post[0][1]
final = rows[-1][1]
growth = (final / baseline - 1.0) * 100.0 if baseline else 0.0

summary = (
    f"# Soak summary {sys.argv[2]}\n\n"
    f"- samples: {len(rows)}\n"
    f"- baseline (post-warmup): {baseline} bytes\n"
    f"- final: {final} bytes\n"
    f"- growth: {growth:.2f}% (budget {max_growth:.0f}%)\n"
    f"- limit guard: {mem_limit * fraction:.0f} bytes "
    f"(limit {mem_limit:.0f} x {fraction})\n"
)
with open(summary_path, "w", encoding="utf-8") as handle:
    handle.write(summary)

print(
    f"soak: baseline={baseline} final={final} growth={growth:.2f}% "
    f"budget={max_growth:.0f}%"
)
if growth > max_growth:
    print(f"soak: RSS grew {growth:.2f}% after warm-up (> {max_growth:.0f}%)", file=sys.stderr)
    sys.exit(1)
if mem_limit and final > mem_limit * fraction:
    print(
        f"soak: final RSS {final} exceeds {fraction:.0%} of the "
        f"{mem_limit:.0f}-byte limit",
        file=sys.stderr,
    )
    sys.exit(1)
print("soak: RSS growth within budget")
PY

echo "soak: artifacts in $OUT"
