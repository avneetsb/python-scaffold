# Application security

What the scaffold gives a generated service, where each control lives, and what remains your job.
For the agent runtime's threat model see [Agent security threat model](../architecture/AGENT_SECURITY.md).

## Authentication

`create_service_app(auth=...)` accepts a FastAPI dependency. When it is set, it is attached to every
domain router, while health, readiness and metrics stay unprotected so the orchestrator can probe them.
Use an API-key or token check in that dependency; the scaffold does not ship a user directory.

Do not put credentials in code or in compose files. Read them from the environment or from OpenBao
(see Secrets).

## Secrets

Secrets come from OpenBao through `scaffold_config.OpenBaoClient`, or from environment variables that
the orchestrator injects. Settings loading (`scaffold_service.settings`) fails closed: a missing required
value stops startup and the error names the variable, never its value.

Secret scanning runs before commit and in CI: `.gitleaks.toml` is read by the local hook and by the CI
job, so a committed credential blocks the change in both places. The operational how-to is [Secrets and passwords](SECRETS.md).

## Input validation

Request bodies and query parameters are validated by Pydantic models before a handler runs. Validation
failures are returned as RFC 9457 problem details (`application/problem+json`) with the offending
fields, never as raw tracebacks. Keep handlers thin: validate at the edge, then pass typed values inward.

## Outbound calls

Any outbound request to a URL that a user or a model can influence goes through the SSRF guard in
`scaffold_agent.ssrf`. `is_forbidden_address` refuses private, loopback, link-local and metadata
addresses, and `HttpFetcher` checks the address it actually connects to. Do not call `httpx` directly
with unchecked URLs.

## Headers

`create_service_app` sets `Strict-Transport-Security` (`max-age=31536000; includeSubDomains`) and
`X-Content-Type-Options: nosniff` on every response, using `setdefault` so a handler can override them
deliberately. CORS is off unless `CORS_ORIGINS` names the allowed origins.

## Supply chain

CI runs `pip-audit` against the locked dependencies on every change, and fails on a known vulnerability
in a third-party package. Dependency changes follow the upgrade-dependency skill: the lockfile is
regenerated in the same change as the manifest, so the audit sees exactly what will ship.

Pin images by tag and digest in compose files, the way the existing services are pinned.
