#!/usr/bin/env bash
# scripts/openbao-init.sh — initialise OpenBao dev secrets for local setup.
#
# OpenBao runs in dev mode (auto-init + auto-unseal, in-memory storage). This
# script enables the KV v2 secrets engine and writes the dev secrets the
# scaffold services read. Dev storage is NOT persisted: re-run after restart.
#
# Usage: ./scripts/openbao-init.sh
#   Env overrides: OPENBAO_ADDR (default http://localhost:8200),
#                  OPENBAO_TOKEN (default scaffold-dev-root-token).
set -euo pipefail

: "${OPENBAO_ADDR:=http://localhost:8200}"
: "${OPENBAO_TOKEN:=scaffold-dev-root-token}"

echo "Waiting for OpenBao at ${OPENBAO_ADDR} ..."
for _ in $(seq 1 30); do
  seal_status=$(curl -sf "${OPENBAO_ADDR}/v1/sys/seal-status" 2>/dev/null || true)
  if [[ "$seal_status" == *'"sealed":false'* ]]; then
    echo "OpenBao is unsealed."
    break
  fi
  sleep 1
done

# Enable KV v2 at secret/ (idempotent: ignore "path already in use").
curl -s -o /dev/null -X POST "${OPENBAO_ADDR}/v1/sys/mounts/secret" \
  -H "X-Vault-Token: ${OPENBAO_TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"type":"kv-v2"}' || true

# Write dev secrets (placeholders for local development only).
curl -s -o /dev/null -X POST "${OPENBAO_ADDR}/v1/secret/data/scaffold/postgres" \
  -H "X-Vault-Token: ${OPENBAO_TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"data":{"username":"scaffold","password":"***"}}'

curl -s -o /dev/null -X POST "${OPENBAO_ADDR}/v1/secret/data/scaffold/app" \
  -H "X-Vault-Token: ${OPENBAO_TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"data":{"log_level":"INFO","environment":"local"}}'

echo "OpenBao dev secrets written: secret/scaffold/postgres, secret/scaffold/app"
