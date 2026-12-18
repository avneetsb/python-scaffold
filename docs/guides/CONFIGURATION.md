# Configuration

How a generated service declares and reads its configuration: declarative
settings, the environment surface, secrets through OpenBao, per-feature
settings fragments, and how a missing value fails. Platform context lives in
[docs/architecture/TECH_STACK.md](../architecture/TECH_STACK.md).

## Declaring settings

`scaffold_config` (libs/scaffold-config) is the declarative settings surface:
a service declares its settings once, typed (`py.typed`), and reads them through
the resolved config object — never through scattered `os.environ` lookups at the
call site. No IO happens at import time; resolution is explicit at startup so a
bad value fails where it is declared, not three calls deep.

## Environment

Configuration is environment-driven: copy `.env.example` to `.env` and adjust;
every value has a sane local default in `docker-compose.yml`. Key groups:
`POSTGRES_HOST/PORT/USER/PASSWORD/DB` with `DATABASE_POOL_SIZE` and
`DATABASE_MAX_OVERFLOW`, the Redis and NATS surfaces, and per-lib overrides such
as `SCAFFOLD_CACHE_POOL_SIZE` (an env override wins over the default, and the
pooling gate keeps it positive). Bring the stack up with `make up` and confirm
health with `make ps` before tuning anything.

## Secrets

Do not put credentials in code or in compose files. Read them from the
environment or from OpenBao through `scaffold_config.OpenBaoClient`; the
OpenBao overlay is part of the compose stack and local development can use env
values instead. A secret that appears in a commit is a defect with no grace
period — rotate it and say so in the bead. The procedure lives in [Secrets and passwords](SECRETS.md).

## Feature settings

`make new-service name=<svc> features=db,cache,queue,worker,agent` renders one
settings fragment per requested feature, so a service's config matches exactly
the resources it uses. Unknown feature flags are refused at generation time
(ValueError naming the flag), and a feature's settings never leak into a service
that did not request it.

## Failures

A missing required value fails fast: resolution raises at startup with the key
named, rather than defaulting silently to an unusable value. Optional values
carry explicit defaults in the declaration, so "unset" is a decision, not an
accident. At runtime, a resource that is configured but unreachable degrades
loudly — readiness reports 503 problem details naming the dependency — instead of
returning stale or empty results.
