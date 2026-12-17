# Duplication baseline (jscpd)

Recorded for `scaffold-7xi.10.5` (plan gate `g_dup`). The gate is the `dup`
stage of `scripts/verify_all.sh` and CI: `.jscpd.json` fails the run when the
measured duplication percentage exceeds its `threshold`.

Command, run from the repo root:

```bash
pnpm exec jscpd --config .jscpd.json
```

Baseline measured 2026-12-17 with jscpd 5.4.3 (minTokens 50, formats python +
typescript + tsx):

| Format     | Files analyzed | Total lines | Clones | Duplicated lines |
| ---------- | -------------: | ----------: | -----: | ---------------: |
| python     |            156 |       15486 |     26 |      305 (1.97%) |
| tsx        |            872 |       57969 |    381 |    6316 (10.90%) |
| typescript |             80 |        6217 |      3 |       22 (0.35%) |
| Total      |           1108 |       79672 |    410 |     6643 (8.34%) |

The threshold is 9: the measured 8.34% passes with churn headroom, and
systematic growth in duplication fails the run. tsx dominates the baseline —
the design-system catalog (presets, kernels, stories) is structurally
repetitive by design. The ignore list covers generator-owned files
(`main.py`, `config.py`, `compose.yml`), migrations, generated API clients and
fixtures only; it is not a place to hide growth.

Re-measure after a deliberate convention change and update the table and the
threshold in the same commit. A threshold raise needs its reason recorded here.
