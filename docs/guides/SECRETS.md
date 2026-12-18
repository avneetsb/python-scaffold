# Secrets and passwords

Where credentials live in this scaffold and how to create, rotate and update them: the
environment surface for local development, OpenBao for application secrets, and the
fail-closed overlay generated services read. Policy is canonical in
[Application security](SECURITY.md) and [Configuration](CONFIGURATION.md); this page is
the procedure. The scaffold API key has its own runbook:
[API key rotation](API_KEY_ROTATION.md).

## What holds which credential

| Credential               | Where it lives                         | Local default             |
| ------------------------ | -------------------------------------- | ------------------------- |
| Postgres password        | `POSTGRES_PASSWORD` (`.env` / compose) | `change-me`               |
| Grafana admin password   | `GRAFANA_ADMIN_PASSWORD`               | `admin`                   |
| OpenBao root token (dev) | `OPENBAO_TOKEN`                        | `scaffold-dev-root-token` |
| Application secrets      | OpenBao KV v2 under `secret/`          | `scripts/openbao-init.sh` |

## Local development: .env

`.env.example` documents the full environment surface; copy it to `.env` and adjust.
Every value has a sane local default in `docker-compose.yml`, and `.env` is the single
place to override it. `.gitignore` excludes `.env` and `.env.*` while keeping
`.env.example` committed — a real credential in a committed file is caught by the
secret scan before commit (see [Application security](SECURITY.md)).

## OpenBao in the local stack

The compose stack runs OpenBao in dev mode: auto-init, auto-unseal, in-memory storage,
fixed root token. Dev storage is not persisted — after any restart or `make down`,
re-run the init script:

```bash
./scripts/openbao-init.sh
```

It enables the KV v2 engine at `secret/` (idempotent) and writes the dev secrets
services read: `secret/scaffold/postgres` (username/password) and `secret/scaffold/app`
(log_level/environment). Point it elsewhere with `OPENBAO_ADDR`, authenticate with
`OPENBAO_TOKEN`. "OpenBao sealed / secrets missing" in
[Troubleshooting](TROUBLESHOOTING.md) covers the restart case.

## Create or update a secret

Secrets are KV v2 data dicts at `secret/data/<path>`. Write one the way the init
script does — POST the full data dict; writing an existing path stores a new version:

```bash
curl -s -X POST http://localhost:8200/v1/secret/data/scaffold/<path> \
  -H "X-Vault-Token: $OPENBAO_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"data":{"key":"value"}}'
```

With `OPENBAO_TOKEN` exported — the dev default is documented in `.env.example`
and used by `scripts/openbao-init.sh` — read it back with GET on the same URL; the payload nests the data under `data.data`,
which is what `OpenBaoClient.get_secret` returns.

## Read secrets from a service

`scaffold_config.OpenBaoClient` is the read path: `from_env()` builds it from
`OPENBAO_ADDR`, `OPENBAO_TOKEN` and `OPENBAO_MOUNT` (default `secret`), and
`await client.get_secret("scaffold/postgres")` returns the data dict, raising
`ConfigError` when the path is absent.

Generated services keep settings fail-closed (ADR-0009, `scaffold_service.settings`):
declare secret-bearing fields with `env_str(...)`/`env_int(...)`, and when an overlay
is supplied its values take precedence over the environment — an overlay that cannot
be reached is a refusal to start, never a silent fallback. Missing and malformed
values fail at startup naming the offending variable, never its value.

## Rotate a password

- **Application secrets in OpenBao:** write the new value to the same path (section
  above). Code calling `get_secret` sees it immediately; services that read the
  overlay through settings pick it up at their next startup.
- **The Postgres password:** the dev volume keeps the password the container was
  first initialised with, so changing `POSTGRES_PASSWORD` in `.env` alone does not
  rotate it inside an existing volume. On a running store, rotate at the database
  itself (for example `ALTER USER ... WITH PASSWORD ...`) and update `.env` and
  OpenBao in the same change. A clean local reset is `docker compose down -v`
  followed by `make up` — that deletes local database data, so only do it when losing
  it is acceptable.
- **The Grafana admin password:** provisioned from `GRAFANA_ADMIN_PASSWORD` at first
  start; with the existing `grafana_data` volume, changing the variable does not
  rewrite the stored password. Rotate it in the Grafana UI, or reset the volume
  locally (same `docker compose down -v` caveat — that also deletes dashboards and
  users).
- **The scaffold API key:** [API key rotation](API_KEY_ROTATION.md).

A secret that appears in a commit is a defect with no grace period: rotate it and say
so in the bead ([Configuration](CONFIGURATION.md)). The pre-commit hook runs gitleaks
against staged content when installed (`.gitleaks.toml`), with a fallback scan, and CI
runs the same class of check ([Application security](SECURITY.md)). Install the hooks
with `make hooks` if a fresh checkout has not run them yet.
