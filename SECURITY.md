# Security Policy

## Scope and posture

python-scaffold is a **local development scaffold**. It runs entirely on your
machine via Docker Compose and ships **no authentication or authorization** by
design (see [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)
— out of scope). It is not intended for production exposure.

The stack uses development-mode secrets: OpenBao runs in dev mode with a fixed
root token, and `.env` holds local defaults. **Never** point this scaffold at
real credentials or expose it to a network you do not control.

## Supported versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | ✅        |

## Reporting a vulnerability

Please **do not** open a public issue for security vulnerabilities.

Report them privately, using GitHub's private vulnerability reporting (the repository's
**Security** tab, then **Report a vulnerability**), or by email to avneetbindra180691@gmail.com. Include:

- A description of the vulnerability and its impact.
- Steps to reproduce, including any configuration used.
- Any potential fix you would like to suggest.

We will acknowledge receipt and work with you on a disclosure timeline.

## Security-relevant design notes

- **Secrets** are read from OpenBao at startup; none are baked into images or
  committed (`.env` is gitignored).
- **No authN/authZ** — this is a deliberate scaffold boundary, not an oversight.
  Adding authentication requires an accepted [ADR](docs/adr/ADR.md).
- **Connection pooling** is explicit and bounded across db, cache, http, queue,
  and logging (architecture rule 4).
- Dependencies are pinned via `uv.lock` and `pnpm-lock.yaml`; review updates
  before merging.
