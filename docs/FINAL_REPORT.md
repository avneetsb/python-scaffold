# Final report: agentic scaffold

Status of the goal tree `scaffold-ogp` at the time of writing. The beads ledger is the source of
truth; this page summarises it and names what remains open on purpose.

## Verified evidence

- Full battery: `make verify-full` on the committed tree, `RESULT: PASS (24 stages)`. The artifact
  directory is named in the closing note of `scaffold-ogp.11.2.1`.
- Workflow load profile: `make load-test PROFILE=workflow` exits 0. The report is in
  `docs/PERFORMANCE.md`; no workflow latency budget exists yet.
- Dogfood acceptance: `make accept SPEC=link-summarizer` reports 4 of 4 scenarios passing. Each
  scenario was also run against the live local stack.
- Licence gate: `python3 scripts/check_licenses.py` exits 0 in the default environment.

## Owner decisions executed

- Locust profile: the `load-test.sh` `PROFILE` switch is committed whole.
- Demo sign-off (`scaffold-ogp.11.1.4`): approved by the owner.
- Live LLM smoke: run against the owner's local model, not a paid key. The result is 3 of 5 cases
  passing (see below).
- Licences: `huey` and `skops` accepted after reading their LICENSE texts (both MIT).
- Push: `agentic-scaffold` pushed to `origin`.

## Open on purpose

- `scaffold-gf8` (deferred): the live eval's two exact-text cases fail against the local model's
  prose output. The owner decides between exact text and containment assertions.
- `scaffold-b72` (deferred): ZPL-2.1 packages fail the licence gate when the load extra is
  installed. The owner chooses an option.
- `scaffold-g2h`, `scaffold-6co`, `scaffold-34o`, `scaffold-sn7` (deferred carriers).

## Known caveats

- The live eval's exact-text assertions are a design question, not a harness fault.
- The licence gate reads the installed environment; the result depends on whether the load extra
  is installed.
- The run-list endpoint (`GET /workflows/runs`) is not paginated and is the slowest endpoint
  measured. It is the first follow-up for performance work.
- The nightly browser job is defined and linted but has not run on GitHub Actions.
