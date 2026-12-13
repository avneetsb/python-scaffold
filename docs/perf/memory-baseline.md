# Memory baseline

Recorded for `scaffold-7xi.1.5`.

## Method

- App: a bare `create_service_app(title, version, description)` from `scaffold_service.app`, served by
  one uvicorn process (`uvicorn baseline_app:app --port 8765`) on macOS, CPython 3.12.
- Measurement: resident set size (RSS) of the listening uvicorn process, read with `psutil`.
  - `idle`: after the server answered `GET /health/live` and one second elapsed.
  - `after load`: after 3000 sequential `GET /health/live` requests from `httpx`.
- Harness: a throwaway script run from the scratch directory. It is not committed; the numbers below
  are its output.

## Results

| Measurement         | RSS (MiB) |
| ------------------- | --------: |
| idle                |      56.0 |
| after 3000 requests |      56.3 |

Growth over 3000 requests: 0.3 MiB, about 0.1 KiB per request. That is within noise for a single run.

## Scope and limits

- This is a bare app with the health route only. It does not include the sample services, their
  database, cache, queue or agent dependencies, so it is a floor, not a container measurement.
- One run, one platform (macOS), sequential client. Concurrent load and longer soak were not measured.
- No container, cgroup or Docker limit is applied, so the figures are unbounded RSS.

## Proposed limits

These are starting values for the generator template, to be revalidated when the harvested services
exist (P8):

- Memory limit per service container: 256 MiB, about 4.5x the measured idle floor, leaving room for
  request-time allocations and the dependencies the bare app omits.
- Alert when RSS exceeds 80% of the limit for 10 minutes; this is the saturation signal that feeds the
  alert work in P6.

## Allocator verdict

Allocator verdict: keep the default allocator. The measured growth over 3000 requests is 0.3 MiB, so
there is no evidence that a custom allocator or allocator tuning would reduce memory for this workload.
Revisit only if a soak test of the harvested services shows sustained growth.
