# API design

Every generated service exposes one HTTP contract: ADR-0017 (docs/adr/ADR.md)
defines it, the generator template demonstrates it, and the conventions gate
(`scripts/check_api_conventions.py`) enforces it against each service's OpenAPI
snapshot. The examples below are the template's own `api.py` code — copy the
shape, not the resource names.

## Conventions

- Resources are plural nouns. The template serves `/ping` (liveness),
  `GET /items` (list) and `POST /items` (create).
- Pydantic models describe both sides: `Item` is the response model,
  `ItemCreate` the request body — one declaration feeds validation and the
  OpenAPI schema.
- Errors, lists and retries follow the three rules below; reuse the helpers in
  `libs/scaffold-service` rather than hand-rolling them, and check
  docs/LIBS_INDEX.md before writing anything new.

## Errors

- Every error response is `application/problem+json` (RFC 9457) with `type`,
  `title`, `status`, `detail`, `instance` and a `correlation_id` extension
  member.
- Each `ScaffoldError` subclass declares its own status —
  `ServiceUnavailableError` is 503, others 500 — and the platform app maps
  them through the shared handler.
- Request-validation failures render in the same problem schema; ADR-0017
  replaces FastAPI's `HTTPValidationError` in the OpenAPI output.
- The gate fails any snapshot where a declared 4xx/5xx response lacks
  `application/problem+json`. The taxonomy, retries and degradation live in
  docs/guides/ERROR_HANDLING.md.

## Lists

- Every list endpoint returns a `Page` of opaque keyset cursors — never a bare
  array. `limit` defaults to 50 and is bounded to 1..200 by `limit_param`;
  `cursor` is base64url-encoded JSON and a tampered cursor is a 400 problem.

```python
@router.get("/items", response_model=Page[Item])
async def list_items(cursor: str | None = None, limit: int = Depends(limit_param)) -> Page[Item]:
```

- The gate checks every list operation: its 200 schema must be Page-shaped and
  it must declare an integer `limit` with maximum ≤ 200.

## Idempotency

- A retriable `POST` accepts an `Idempotency-Key` header:
  `require_idempotency_key` reads it and `run_idempotent` stores the first
  response for the same key and body fingerprint within a TTL (300 seconds in
  the template), replaying it on retry.
- The same key with a different body is a 422 problem — never a silent
  duplicate, never a silent corruption.
- The template's `POST /items` answers 201 on first call and replays the
  stored response for a retried key.

## Validation

- Request bodies are pydantic models with explicit bounds — the template's
  `ItemCreate.name` is `Field(min_length=1, max_length=200)`.
- Failures render as problem details (see Errors), and `response_model`
  declarations pin the output schema the snapshot records.
- Environment configuration is validated the same way — one declared field per
  variable; docs/CONFIGURATION.md owns that contract.

## Versioning

- Services expose one stable contract; no URL version prefix exists today.
  Stability comes from artifacts instead of paths: the committed OpenAPI
  snapshot records the exact surface, typed clients make drift fail at build
  time, and the repository follows Semantic Versioning per
  docs/guides/RELEASE_PROCESS.md.
- A breaking change is an API change: it takes an ADR in docs/adr/ADR.md, a
  CHANGELOG entry and a migration note — the change-docs skill routes it.
- If path versioning is ever needed, that decision belongs in a new ADR
  first; this guide follows the record.

## Contracts and clients

- Refresh a service snapshot after every route change:
  `uv run python scripts/openapi_snapshot.py --write`. The generated service's
  `test_openapi_snapshot.py` pins it, and the conventions gate enforces
  ADR-0017 over it.
- `make gen-api` regenerates the typed frontend client; `make gen-api-check`
  fails when a client is stale. Never hand-write request or response shapes —
  import the generated client (frontend/ui-app/src/api/client.ts), which calls
  services same-origin through Traefik with relative URLs.
