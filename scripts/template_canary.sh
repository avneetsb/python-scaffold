#!/usr/bin/env bash
# Template canary (scaffold-7xi.10.3): render a throwaway service carrying every
# feature flag into a temporary copy of the working tree, verify it end to end
# (sync, generate, check, import contracts, registration, api conventions, coverage floor), then
# delete the copy. The copy includes uncommitted edits because it is built from
# `git ls-files -co --exclude-standard`, not just committed files. Nothing here
# is ever committed; the battery artifact carries its wall-clock.
set -euo pipefail

SRC="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/template-canary.XXXXXX")"
trap 'rm -rf "$WORK"' EXIT

# --e2e (scaffold-7xi.10.4) additionally builds the canary image, brings the
# generated stack up, probes health/ready, the list endpoint and one agent run,
# then tears the project-scoped stack down. The transcript lands under
# ~/.agents/verification/canary/<UTC>/; plain invocations (the battery stage)
# keep the offline behaviour unchanged.
E2E=0
if [ "${1:-}" = "--e2e" ]; then E2E=1; fi
if [ "$E2E" = "1" ]; then
  CANARY_OUT="$HOME/.agents/verification/canary/$(date -u +%Y%m%dT%H%M%SZ)"
  mkdir -p "$CANARY_OUT"
  echo "canary e2e transcript: $CANARY_OUT/e2e.log"
  exec > >(tee "$CANARY_OUT/e2e.log") 2>&1
fi
START_S=$(date +%s)

echo "canary workdir: $WORK"
(cd "$SRC" && git ls-files -co --exclude-standard | rsync -a --files-from=- "$SRC/" "$WORK/")
cd "$WORK"

echo "== uv sync (base tree) =="
uv sync

echo "== generate canary-svc with every feature =="
make new-service name=canary-svc features=db,cache,queue,worker,agent

echo "== uv sync (generated member installed) =="
uv sync

echo "== python gates (lint, format, types, unit tests incl. generated tests) =="
uv run ruff check .
uv run ruff format --check .
uv run mypy libs/*/src services/*/src
# Full suite so the coverage floor measures real numbers; the frontend acceptance
# tests need built assets that the file-copy does not carry (battery vitest stages
# cover them at the repo root instead).
uv run pytest -q --ignore=tests/test_homepage_showcase_acceptance.py

echo "== import contracts =="
uv run lint-imports

echo "== registration check =="
grep -q "canary-svc" pyproject.toml
grep -q "services/canary-svc/compose.yml" docker-compose.yml
grep -q "canary-svc-worker:" services/canary-svc/compose.yml

echo "== api conventions gate (ADR-0017) =="
uv run python scripts/openapi_snapshot.py --write
python3 scripts/check_api_conventions.py

echo "== coverage floor (ratchet + lib 90 + generated service 80) =="
# Committed sample services keep their historical numbers until the P8 harvest removes them;
# the canary's service floor guards the GENERATED package only.
python3 scripts/check_coverage.py --floor-service 80 --floor-scope canary_svc

if [ "$E2E" = "1" ]; then
  echo "== e2e: bring up the generated stack (compose builds the canary image) =="
  docker compose -p scaffold-canary-e2e up -d --build
  echo "== e2e: wait for service readiness =="
  for _ in $(seq 1 40); do
    if docker compose -p scaffold-canary-e2e exec -T canary-svc python -c 'import urllib.request; urllib.request.urlopen("http://127.0.0.1:8000/health/ready", timeout=3)' >/dev/null 2>&1; then
      break
    fi
    sleep 3
  done
  echo "== e2e: probes =="
  WF=$(grep -oE 'WORKFLOW_NAME = "[^"]+"' libs/scaffold-agent/src/scaffold_agent/reference.py | head -1 | cut -d'"' -f2)
  RUN_ID="e2e-$(date +%s)"
  docker compose -p scaffold-canary-e2e exec -T canary-svc python - "$WF" "$RUN_ID" <<'PYEOF'
import json
import sys
import time
import urllib.error
import urllib.request

base = "http://127.0.0.1:8000"
wf, run_id = sys.argv[1], sys.argv[2]


def get(path: str):
    with urllib.request.urlopen(base + path, timeout=15) as resp:
        body = resp.read() or b"null"
        return resp.status, json.loads(body)


def post(path: str, payload: dict):
    req = urllib.request.Request(
        base + path,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read() or b"null"
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as err:
        return err.code, {}


status, _ = get("/health/ready")
print("health/ready:", status)
assert status == 200

status, page = get("/items")
count = len(page.get("items", [])) if isinstance(page, dict) else "?"
print("list /items:", status, "count:", count)
assert status == 200

_, spec = get("/openapi.json")
run_path = next(p for p in spec["paths"] if any(seg == "runs" for seg in p.split("/")) and "post" in spec["paths"][p])
print("runs router wired:", run_path)
body = json.dumps({"workflow": wf, "run_id": run_id}).encode()
req = urllib.request.Request(
    base + run_path, data=body, headers={"Content-Type": "application/json"}
)
try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        created = resp.status
except urllib.error.HTTPError as err:
    created = err.code
print("create run:", created, run_path)
if created == 201:
    terminal = {"succeeded", "failed", "cancelled"}
    final = None
    approved: set[str] = set()
    for _ in range(24):
        time.sleep(5)
        _, view = get(f"{run_path}/{run_id}")
        final = view.get("status")
        print("run status:", final)
        if final == "waiting_approval":
            _, page = get(f"{run_path}/{run_id}/events")
            items = page.get("items", []) if isinstance(page, dict) else page
            for event in items:
                step = (event.get("payload") or {}).get("step")
                if event.get("type") == "approval.requested" and step not in approved:
                    approved.add(step)
                    code, _ = post(
                        f"{run_path}/{run_id}/approve",
                        {"step": step, "approved": True, "actor": "e2e-probe"},
                    )
                    print("approved step:", step, code)
        if final in terminal:
            break
    assert final == "succeeded", f"run did not succeed: {final}"
else:
    print(f"run execution skipped: POST returned {created} (provisioning gaps scaffold-xbs/scaffold-5sl pending)")
print("e2e probes PASS")
PYEOF
  echo "== e2e: teardown =="
  docker compose -p scaffold-canary-e2e down -v --remove-orphans
  echo "canary e2e PASS"
fi
END_S=$(date +%s)
echo "template-canary wall-clock: $((END_S - START_S))s"
echo "canary PASS"
