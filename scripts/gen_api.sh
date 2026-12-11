#!/usr/bin/env bash
# Regenerate typed API clients for ui-app from the committed OpenAPI snapshots (scaffold-ogp.8.2.1).
set -euo pipefail
cd "$(dirname "$0")/../frontend/ui-app"
mkdir -p src/api/generated
for svc in example-service ml-service workflow-service; do
  pnpm exec openapi-typescript "../../services/${svc}/openapi.json" -o "src/api/generated/${svc}.ts"
done
