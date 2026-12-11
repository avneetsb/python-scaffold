#!/usr/bin/env bash
# Stale clients fail the gate: regenerate, then fail on any tracked diff or untracked file under
# the generated directory (scaffold-ogp.8.2.2). Regeneration is deterministic, so a clean tree
# passes and a committed client that no longer matches its snapshot fails.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
generated="frontend/ui-app/src/api/generated"
bash "$root/scripts/gen_api.sh"
if [ -n "$(git -C "$root" status --porcelain -- "$generated")" ]; then
  echo "gen-api-check: generated clients are stale; run make gen-api and commit" >&2
  git -C "$root" status --short -- "$generated" >&2
  exit 1
fi
echo "gen-api-check: generated clients match the snapshots"
