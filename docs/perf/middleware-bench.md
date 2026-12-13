# Middleware benchmark: BaseHTTPMiddleware vs pure ASGI

Recorded for `scaffold-7xi.1.4`. Evidence E8: `libs/scaffold-service/src/scaffold_service/metrics.py`
defines `MetricsMiddleware(BaseHTTPMiddleware)`, and `app.py` also registers `CorrelationMiddleware`
and an `@app.middleware("http")` hook.

## Method

- Framework: FastAPI 0.167.0 on Starlette 1.10.0; client: httpx 0.29.0 `ASGITransport` (in-process,
  no network).
- Three app variants serving one JSON route `GET /x`:
  - `none`: no middleware.
  - `pure`: a pure ASGI pass-through class (`__call__(scope, receive, send)`).
  - `base`: a `BaseHTTPMiddleware` subclass whose `dispatch` only awaits `call_next`.
- Per variant: 200 warm-up requests, then 2000 timed requests with `time.perf_counter`.
- Repeated 3 times in one process, interleaved by variant.
- Interpreter: CPython 3.12 under `uv run`.

## Results (microseconds per request, client-side, in-process)

| Variant | Rep | Median |   p95 |
| ------- | --: | -----: | ----: |
| none    |   0 |  115.6 | 134.7 |
| none    |   1 |  115.9 | 126.9 |
| none    |   2 |  115.4 | 129.2 |
| pure    |   0 |  115.2 | 132.0 |
| pure    |   1 |  115.3 | 124.3 |
| pure    |   2 |  116.6 | 163.5 |
| base    |   0 |  276.7 | 328.4 |
| base    |   1 |  281.4 | 590.6 |
| base    |   2 |  281.9 | 325.2 |

Derived: `BaseHTTPMiddleware` adds about 165 µs median per request over the bare app (about 2.4x).
A pure ASGI middleware adds no measurable cost in this setup.

## Verdict

Verdict: rewrite the request-path middleware as pure ASGI. `BaseHTTPMiddleware` costs about 165 µs per
request even with a no-op dispatch. `MetricsMiddleware` and `CorrelationMiddleware` run on every
request, so the overhead applies to all generated services. The `@app.middleware("http")` hook in
`app.py` uses the same mechanism and should be converted with them.

No bead under `scaffold-7xi.2` tracks this rewrite yet, so one must be filed before the middleware work starts. This spike changes no code.

## Limits of this measurement

- In-process transport: it excludes the network stack and the server. The absolute numbers are
  therefore lower than production; the ratio is the signal.
- One route and a small JSON body. Streaming responses were not measured; `BaseHTTPMiddleware` has
  known costs there too, which this spike did not quantify.
- Not run under load. Concurrency effects are untested.

## After conversion (scaffold-7xi.2.18)

`MetricsMiddleware` is now pure ASGI. Same method as above, with the real class on a FastAPI
route (`MetricsMiddleware` added vs no middleware), three interleaved repetitions:

| Variant | Rep | Median (us) | p95 (us) |
| ------- | --: | ----------: | -------: |
| none    |   0 |       116.4 |    163.7 |
| metrics |   0 |       121.0 |    160.4 |
| none    |   1 |       115.0 |    136.5 |
| metrics |   1 |       120.3 |    158.4 |
| none    |   2 |       114.9 |    133.1 |
| metrics |   2 |       120.3 |    147.2 |

The converted middleware adds about 5 us median per request, against about 165 us for the
`BaseHTTPMiddleware` version measured above. The p95 values overlap across repetitions.
`CorrelationMiddleware` was already pure ASGI. The `@app.middleware("http")` security-headers hook in
`app.py` is still a `BaseHTTPMiddleware`-style hook and is not converted by this bead.
