#!/usr/bin/env bash
# clean-export-check.sh — determinism proof: the committed tree alone, plus the
# single documented command (`docker compose up -d --build`), must rebuild the
# full stack healthy on any machine. Exports `git archive HEAD` to a temp dir
# (no .env, no local state), builds, waits for healthchecks, probes the
# traefik-routed endpoints, then tears everything down.
#
# Usage: scripts/clean-export-check.sh [--keep]
#   --keep  keep the export dir for inspection (default: removed)
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KEEP="${1:-}"
ARTIFACT_DIR="${CLEAN_EXPORT_ARTIFACT_DIR:-$HOME/.agents/verification/battery/goal-mxj7wzp8-cleanexport}"
mkdir -p "$ARTIFACT_DIR"
LOG="$ARTIFACT_DIR/clean-export-$(date -u +%Y%m%dT%H%M%SZ).log"

log() { printf '[clean-export] %s\n' "$*" | tee -a "$LOG"; }

EXPORT_DIR="$(mktemp -d "${TMPDIR:-/tmp}/scaffold-clean-export.XXXXXX")"
cleanup() {
  if [ "$KEEP" = "--keep" ]; then
    log "kept export at $EXPORT_DIR"
  else
    rm -rf "$EXPORT_DIR"
  fi
}
trap cleanup EXIT

# --- Advisory pre-check: host ports the stack publishes (not fatal). ---
BUSY=""
for p in 80 5432 3000 9090 5001; do
  if nc -z 127.0.0.1 "$p" 2>/dev/null; then BUSY="$BUSY $p"; fi
done
[ -n "$BUSY" ] && log "WARNING: host ports already listening:$BUSY — compose up may fail on binding; stop the other stack first."

log "exporting committed tree: git archive HEAD -> $EXPORT_DIR"
git -C "$REPO_ROOT" archive HEAD | tar -x -C "$EXPORT_DIR"

cd "$EXPORT_DIR"
log "single command: docker compose up -d --build --wait"
if ! docker compose up -d --build --wait --wait-timeout 420 >>"$LOG" 2>&1; then
  log "FAIL: compose up did not reach healthy (see $LOG)"
  docker compose ps >>"$LOG" 2>&1 || true
  docker compose down -v --remove-orphans >>"$LOG" 2>&1 || true
  exit 1
fi

log "service states:"
docker compose ps --format 'table {{.Name}}\t{{.State}}\t{{.Health}}' | tee -a "$LOG"

log "endpoint probes through traefik:"
PROBE_FAIL=0
probe() {
  local url="$1" expect="$2" body
  # Herestring (not a pipe): grep -q closing the pipe early would SIGPIPE curl
  # and pipefail would misread that as a probe failure (SC2337).
  if body="$(curl -fsS --max-time 10 "$url" 2>>"$LOG")" && grep -q "$expect" <<<"$body"; then
    log "PASS $url"
  else
    log "FAIL $url (expected '$expect')"
    PROBE_FAIL=1
  fi
}
probe "http://localhost:80/api/health" "ok\|healthy\|status" || true
probe "http://localhost:80/" "<!DOCTYPE\|<html\|<div" || true

log "tearing down"
docker compose down -v --remove-orphans >>"$LOG" 2>&1

if [ "$PROBE_FAIL" != "0" ]; then
  log "RESULT: FAIL (probes) — log: $LOG"
  exit 1
fi
log "RESULT: PASS — clean checkout rebuilt healthy via the single command; log: $LOG"
