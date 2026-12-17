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

END_S=$(date +%s)
echo "template-canary wall-clock: $((END_S - START_S))s"
echo "canary PASS"
