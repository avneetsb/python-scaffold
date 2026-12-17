# Adherence eval

Measures whether a locally installed harness follows the request router: for
each canned request, does the session open the routed `SKILL.md` and name its
gate command? `scripts/adherence_eval.sh` copies the working tree to a scratch
directory, runs each canned request non-interactively inside the copy
(classify-only prompt: open the routed skill, quote its first gate, stop), and
greps each transcript for the skill path and the gate token. It stays outside
the verify battery because it spawns model sessions.

Transcripts for the run recorded here:
`~/.agents/verification/adherence/20261217T214058Z/`
(`pi-add-feature.log`, `pi-fix-bug.log`, `pi-diagnose-failure.log`,
`results.txt`).

## Results

| Harness | Request                                 | Opened SKILL.md | Named gate | Row     |
| ------- | --------------------------------------- | --------------- | ---------- | ------- |
| pi      | add an endpoint to the demo service     | yes             | no         | fail    |
| pi      | fix a defect in the export worker       | yes             | no         | fail    |
| pi      | the billing service failing, readiness… | yes             | yes        | pass    |
| claude  | (all canned requests)                   | —               | —          | not run |
| codex   | (all canned requests)                   | —               | —          | not run |

`claude` and `codex` are installed but reach their configured providers; an
unattended run would spend owner money, so those rows stay not-run until the
owner approves (class-X decision, recorded in scaffold-7xi.11.40 notes).

## Limitations

- A row passes on **open + named**: the transcript shows the routed
  `SKILL.md` path and the gate token. Print-mode stdout cannot prove a gate was
  _executed_; execution proof needs pi session transcripts and is tracked as
  `scaffold-bk6`. Do not read `pass` as execution.
- The 40-line cap applies to the session-start **router section** only
  (`scripts/agent_context.py`); ready/git/verify sections are data-bound and
  uncapped, and the AGENTS.md hand-written budget is pinned separately by
  `tests/test_agent_instructions.py::MAX_HANDWRITTEN_AGENTS_LINES`.
- Two of three pi rows failed the named-gate signal: the session opened the
  routed skill but paraphrased its gate in prose instead of quoting it. That is
  an adherence observation about the harness, not a script defect; re-running
  after skill-gate wording changes is expected to move it.

Verdict: pi adhered 1/3 on the open+named signal (add-feature and fix-bug
opened the routed SKILL.md but did not name its gate in print-mode stdout;
diagnose-failure passed both signals); claude and codex are unmeasured pending
owner spend approval; gate-execution proof is deferred to scaffold-bk6.
