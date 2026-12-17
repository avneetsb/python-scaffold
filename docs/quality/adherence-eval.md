# Adherence eval

Measures whether a locally installed harness follows the request router: for
each canned request, does the session open the routed `SKILL.md` and execute its
gate command? `scripts/adherence_eval.sh` copies the working tree to a scratch
directory, runs each canned request non-interactively inside the copy
(classify prompt: open the routed skill, run its first gate once, stop), records
print-mode stdout for secondary signals, and parses the pi session jsonl with
`scripts/adherence_probe.py` for the proof signals: an executed `read` of the
routed SKILL.md and an executed `bash` command containing the gate token. It
stays outside the verify battery because it spawns model sessions.

Transcripts for the run recorded here:
`~/.agents/verification/adherence/20261217T215659Z/`
(`pi-add-feature.log`, `pi-fix-bug.log`, `pi-diagnose-failure.log`,
`results.txt`).

## Results

| Harness | Request                                 | Opened (jsonl) | Executed gate (jsonl) | stdout open/named | Row     |
| ------- | --------------------------------------- | -------------- | --------------------- | ----------------- | ------- |
| pi      | add an endpoint to the demo service     | yes            | no                    | yes/no            | fail    |
| pi      | fix a defect in the export worker       | yes            | no                    | yes/yes           | fail    |
| pi      | the billing service failing, readiness… | yes            | no                    | yes/no            | fail    |
| claude  | (all canned requests)                   | —              | —                     | —                 | not run |
| codex   | (all canned requests)                   | —              | —                     | —                 | not run |

A row passes only when both jsonl proof signals hold. `claude` and `codex` are
installed but reach their configured providers; an unattended run would spend
owner money, so those rows stay not-run until the owner approves (class-X
decision, recorded in scaffold-7xi.11.40 notes).

## Limitations

- Proof signals come from pi session jsonl (scaffold-bk6): print-mode stdout
  cannot separate quoting from execution, so its greps are recorded only as the
  secondary column.
- The 40-line cap applies to the session-start **router section** only
  (`scripts/agent_context.py`); ready/git/verify sections are data-bound and
  uncapped, and the AGENTS.md hand-written budget is pinned separately by
  `tests/test_agent_instructions.py::MAX_HANDWRITTEN_AGENTS_LINES`.
- Adherence finding recorded for owner review: the local tier opened the routed
  skill 3/3 but executed the routed gate 0/3 — sessions generalized "run the
  first gate" to their own choice (e.g. `make check`) or quoted the gate without
  running it (fix-bug named it in stdout yet never executed it). That is a
  harness-adherence measurement, not a script defect.

Verdict: pi opened the routed SKILL.md on 3/3 canned requests (jsonl read proof)
but executed the routed gate command on 0/3; claude and codex are unmeasured
pending owner spend approval; the execution-proof mechanism itself is verified
(scaffold-bk6), and the 0/3 routed-gate execution is recorded as an adherence
finding for owner review.
