#!/usr/bin/env bash
# Regenerate typed API clients for ui-app from the committed OpenAPI snapshots
# (scaffold-ogp.8.2.1). The service list is derived by scripts/sync_services.py
# --print-clients (scaffold-7xi.10.2): one client per service with a committed
# openapi.json, never a hardcoded list. Stale clients fail the gate that runs
# this script followed by a git-diff check (scripts/gen_api_check.sh).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root/frontend/ui-app"
mkdir -p src/api/generated
services="$(python3 "$root/scripts/sync_services.py" --print-clients)"
[ -n "$services" ] || exit 0
while IFS= read -r svc; do
  pnpm exec openapi-typescript "../../services/${svc}/openapi.json" \
    -o "src/api/generated/${svc}.ts" < /dev/null
done <<< "$services"
