# Memory baseline

Recorded for this baseline. Updated 2026-12-16 with the per-container
measurement that owner decision 2A unblocked; the 2026-12-13 bare-app floor
(commit 8040024) is kept below as a subsection.

## Method

Two harnesses, both throwaway scripts run from the scratch directory; the
numbers below are their output and the load reports are artifacts on disk.

- Per-container (this update): `docker compose up -d` for the shipped
  infrastructure set, wait for healthy, one `docker stats --no-stream` idle
  snapshot. Under-load peak: a sampler records `docker stats --no-stream`
  every 5 s while `scripts/load-test.sh PROFILE=workflow` runs 60 s of locust
  traffic (10 users, spawn 5) through Traefik into the stand-in service, which
  exercises the app container plus Postgres, NATS and Redis over the shared
  network. Peak = maximum sampled RSS per container.
- Allocator repeat: the two app containers are recreated from a compose
  override setting `MALLOC_ARENA_MAX=2` and the identical load is repeated.
- Load reports: recorded development runs (raw artifacts not published; reproduce with `make load-test`)
  (`MALLOC_ARENA_MAX=2`).
- Bare-app floor (2026-12-13): resident set size of one uvicorn process
  serving `create_service_app` from `scaffold_service.app`, read with
  `psutil`, idle and after 3000 sequential `GET /health/live` requests.

## Per-container results

Idle snapshot taken after the stack reported healthy; under-load peak from a
120 s canary-profile load run with the baked-in allocator cap. Re-measured
2026-12-18 (image rebuild + RSS confirmation); the stand-in rows
supersede the 2026-12-16 measurements. Limits follow the bead rule: limit =
ceil(peak x 1.5) rounded up to a multiple of 32 MiB; compose enforces 192 MiB
as operational headroom above the rule-derived proposal (asserted by
tests/test_new_service.py), and the soak's absolute guard uses that enforced cap.

| Container        | Idle (MiB) | Under-load peak (MiB) | Proposed limit (MiB) |
| ---------------- | ---------: | --------------------: | -------------------: |
| traefik          |      212.0 |                 213.4 |                  352 |
| postgres         |      114.6 |                 153.9 |                  256 |
| redis            |       79.9 |                  80.0 |                  128 |
| nats             |       29.6 |                  34.8 |                   64 |
| openbao          |      150.7 |                 152.3 |                  256 |
| loki             |      186.7 |                 201.9 |                  320 |
| grafana          |      663.3 |                 669.4 |                 1024 |
| prometheus       |      176.9 |                 178.9 |                  288 |
| stand-in service |       80.8 |                  86.9 |                  160 |
| stand-in worker  |       70.5 |                  71.8 |                  128 |

Grafana dominates the fleet at idle (663 MiB before any load); its proposed
limit is dominated by that floor, not by request handling. The two measured app
containers stand in for the template canary service (see Gaps).

## Proposed limits

These are starting values for the compose files and the generator template,
derived from the table above with the bead rule limit = ceil(peak x 1.5)
rounded up to 32 MiB:

- traefik 352 MiB, postgres 256 MiB, redis 128 MiB, nats 64 MiB,
  openbao 256 MiB, loki 320 MiB, grafana 1024 MiB, prometheus 288 MiB.
- Generated-service containers: 192 MiB based on the stand-in service and worker
  peaks (110-112 MiB); revalidate against the template canary
  (`make template-canary`) battery runs.
- Alert when RSS exceeds 80% of the limit for 10 minutes; this is the
  saturation signal that feeds the alert work in P6.

## Allocator verdict

Allocator verdict: set `MALLOC_ARENA_MAX=2` for generated-service containers;
the default allocator is measurably worse for this workload inside a Linux
container.

| Process          | Idle, default (MiB) | Idle, arena=2 (MiB) | Peak, default (MiB) | Peak, arena=2 (MiB) |
| ---------------- | ------------------: | ------------------: | ------------------: | ------------------: |
| stand-in service |                98.4 |                77.2 |               110.1 |                91.8 |
| stand-in worker  |               110.1 |                58.0 |               112.1 |                59.7 |

Capping the arenas cuts idle RSS by about 21% on the service container and
about 47% on the worker, and cuts the under-load peak by about 17% and 47%.
This supersedes the 2026-12-13 verdict ("keep the default allocator"), which
was measured on a bare host process on macOS where glibc arena behaviour does
not apply the same way; the container measurement is the one that matters for
shipped containers. Wiring the variable into the template environment is
tracked as a follow-up bead, not folded into this one. Infrastructure images
were not re-measured with the cap; their limits above use default-allocator
peaks and are therefore conservative.

## After

Measured under the same load as the verdict table (2026-12-16 container
measurements) with `MALLOC_ARENA_MAX=2` applied:

| Process          | Idle RSS (MiB) | Peak RSS (MiB) |
| ---------------- | -------------: | -------------: |
| stand-in service |           77.2 |           91.8 |
| stand-in worker  |           58.0 |           59.7 |

These are the arena=2 columns of the verdict table, now enforced at image build
time: `infra/docker/python-service.Dockerfile` sets the ENV in its runtime stage
. The image rebuild and a confirming RSS re-run are parked
until the Docker daemon is available (follow-up bead, trigger `make up`);
infrastructure images remain unmeasured with the cap, so their limits stay
conservative.

## Bare-app floor (2026-12-13)

| Measurement         | RSS (MiB) |
| ------------------- | --------: |
| idle                |      56.0 |
| after 3000 requests |      56.3 |

Growth over 3000 sequential requests: 0.3 MiB, about 0.1 KiB per request,
within noise for a single run. This is a floor, not a container measurement:
a bare app with the health route only, one uvicorn process, no database,
cache, queue or agent dependencies, no cgroup limit.

## Gaps (named, not closed)

- The 192 MiB generated-service limit was measured on the stand-in service and
  worker; the template canary (`make template-canary`) now exists, so revalidate
  the limit against its battery runs.
- ui-app (nginx static) was not measured; it is not part of the memory story
  the bead targets.
- One run, one platform (macOS host, Linux containers), sequential-spawn
  locust profile. Soak behaviour and concurrent-client growth are not
  measured here.
- Infrastructure containers were measured with the default allocator only.
- Redis is internal-only on this machine (host port 6379 occupied); its
  under-load figure comes from the app reaching it over the Docker network,
  which is the production path.
