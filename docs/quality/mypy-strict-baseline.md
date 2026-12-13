# mypy --strict baseline

Recorded for `scaffold-7xi.1.6`. It sizes the strict-mode bead (`scaffold-7xi.7.10`).

Command, run once per lib source tree from the repo root:

```bash
uv run mypy --strict libs/<lib>/src
```

| Lib              | Errors | Files checked | Top error codes     |
| ---------------- | -----: | ------------: | ------------------- |
| scaffold-agent   |      1 |            18 | `no-any-return` (1) |
| scaffold-auth    |      0 |             2 | none                |
| scaffold-cache   |      0 |             2 | none                |
| scaffold-config  |      0 |             2 | none                |
| scaffold-core    |      0 |             5 | none                |
| scaffold-db      |      0 |             3 | none                |
| scaffold-http    |      1 |             2 | `no-any-return` (1) |
| scaffold-logging |      0 |             2 | none                |
| scaffold-queue   |      1 |             3 | `no-any-return` (1) |
| scaffold-service |      1 |            10 | `no-any-return` (1) |

Total: 4 errors across 10 libs, all `no-any-return`.

The four sites:

- `libs/scaffold-agent/src/scaffold_agent/testing.py:120`: returns `Any` from a function declared `dict[str, Any]`.
- `libs/scaffold-http/src/scaffold_http/client.py:78`: returns `Any` from a function declared `float`.
- `libs/scaffold-queue/src/scaffold_queue/producer.py:56`: returns `Any` from a function declared `JetStreamContext`.
- `libs/scaffold-service/src/scaffold_service/app.py:53`: returns `Any` from a function declared `float`.

Each is a single annotated-return fix, so the strict-mode bead is small. The default `mypy` run in CI
is not strict; this baseline measures the strict gap only.
