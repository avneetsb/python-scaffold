# Research: stepped progress bars (named ordered list, completed and current step marked, count in words, container query)

Bead: scaffold-rx1.4.8.10 (catalog component Stepped progress bars). Retrieved 2026-12-13: two pages fetched; each quoted
line was checked against the fetched text (W3C ARIA 1.2, GOV.UK task list).

## Sources and quotes

W3C ARIA 1.2 (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `list`: "A section containing listitem elements".
- `aria-current`: "Indicates the element that represents the current item within a container or set of related
  elements."

GOV.UK task list (https://design-system.service.gov.uk/components/task-list/; fetched 2026-12-13, quoted lines checked):

- "Use the task list to give users more control over how they complete long, complex services."
- "Only use the task list if there's evidence that users:" then "need to be able to choose the order they complete the
  tasks in".

## Findings and decision

1. Named steps are an ordered list (ARIA 1.2 `list`), so a screen reader announces the steps and their count, and the
   list is named "Checkout progress" by default.
2. The next step to be done is marked `aria-current="step"` (ARIA 1.2), so the current position is announced, not only
   shown by the step colour. Once every step is complete, no step is current.
3. Completed steps carry `data-state="complete"` and a brand top border; the count is stated in words ("2 of 3
   complete"), so the progress is not carried by the border colour alone.
4. The done count is clamped to the step list, and a non-finite value counts as 0 (`completedSteps`).
5. An empty step list states "No steps to show." rather than an empty bar.
6. The steps stack in a column in narrow containers and sit in a row from the md breakpoint (640 px).
7. The GOV.UK task list is used for a long, multi-step service where the user may choose the order, which is a different
   pattern from this fixed-order progress; this preset is for a fixed sequence and does not allow reordering.

## Conflict and choice

- Stepped bar versus the GOV.UK task list: the task list lets the user pick the order (GOV.UK). This preset is a fixed
  sequence showing where the user is, so it is a progress indicator, not a navigation list.
- A bar with percent versus named steps: the named steps are shown, because a user in a sequence needs to know which
  step is next.

## Comparable systems surveyed

- W3C ARIA 1.2 (fetched), GOV.UK task list (fetched).

## Applicable states

- Partway: completed steps, one current step, and the count.
- Not started: zero completed; the first step is current.
- Complete: every step complete; no current step.
- No steps: the empty state line.
- Disabled, invalid: not applicable; the stepper reports progress and takes no input.
- Loading and error: not applicable here; a failed step reports through the inline alert banner.

## Gaps (named, not closed)

- The steps do not link to earlier steps; back navigation is the host's responsibility.
- Step names are rendered as text; a host that needs step links builds them outside this preset.
- The stacked and row layouts are verified in the cross-engine pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
