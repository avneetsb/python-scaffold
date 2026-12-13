---
name: fix-bug
description: Fix a reported defect by reproducing it with a failing regression test first, then making the smallest change that turns it green.
---

# Fix a bug

## When to use

A defect is reported, or observed, and the fix should land with proof that it cannot silently return.

## Clarify

Confirm the expected behaviour and the observed behaviour, in one batched question with a recommended
default if either is unclear. Do not guess the expected behaviour from the code.

## Steps

1. Reproduce the defect in a test. Write a failing regression test that encodes the expected
   behaviour and run it. It must fail for the reported reason, not for an unrelated error.
2. Locate the responsible layer. Change the narrowest code that owns the behaviour; do not patch a
   symptom at a caller.
3. Make the regression test pass with the smallest change. Do not widen the scope while fixing.
4. Run the wider checks for the area you touched, then the full battery.

## Gates

- The regression test was seen failing before the fix and passing after it, with the output quoted.
- `make verify` passes.
- `python3 scripts/check_skills.py` passes if this skill or another repo skill changed.

## Done when

The failing regression test is committed with the fix, the full battery is green, and the commit
message names the defect it closes.
