# Research: radio buttons (roving tabindex, arrow keys, default selection, radio versus select)

Bead: scaffold-rx1.4.4.4 (catalog component Radio Buttons). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Pattern and keyboard (learned, not used):

- W3C APG radio group pattern, https://www.w3.org/WAI/ARIA/apg/patterns/radio/: "no more than one of the buttons can be
  checked at a time"; a group may start with "all buttons in the unchecked state".
- APG radio roving tabindex example, https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio/: `tabindex="-1"` on
  all radios except one, which is in the Tab sequence; "On page load, is set on the first radio button in the radio
  group".
- APG keyboard interface, https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/: "the tab sequence should
  include only one focusable element of a composite UI component"; authors "are strongly advised to use the same key
  bindings as similar components".

Choice of control (learned, not used):

- USWDS select, https://designsystem.digital.gov/components/select/: use a select for "about seven to 15 possible
  options"; "Fewer than seven options. Use radio buttons instead."
- VA.gov select, https://design.va.gov/components/form/select: "2 - 5 options: Use Radio button when there are only a
  few options that can all be exposed at once."
- NN/G dropdown list, https://www.nngroup.com/articles/dropdown-list/: "Radio buttons are a stronger alternative" when a
  menu has "only a handful of choices".

Default and opt-out (learned, not used):

- Fluent 2 radio group, https://fluent2.microsoft.design/components/web/react/core/radiogroup/usage: "Present a selected
  option in radio groups by default" when there is a sensible default; use radio groups for up to five options.
- Material Design 3 radio, https://m3.material.io/components/radio-button/accessibility: "Once a radio button is
  selected, the group can't be deselected"; provide a "Not applicable" option or a "Clear selection" control to opt out.

## Findings and decision

1. Roving tabindex: one radio in the Tab sequence (the checked one, or the first when none is checked), arrow keys move
   and check (APG). Same bindings as native radio groups.
2. Default: none selected unless a default exists; an opt-out option or a clear control is provided when "none" is a
   valid answer (M3, Fluent).
3. Threshold: radio for up to five options that can all be shown at once; select above that (VA.gov, Fluent); USWDS's
   seven is recorded as the alternative and not adopted.
4. Group name: a `fieldset` with a `legend` (APG, shared with checkbox-groups).

## Conflict and choice

- The threshold: USWDS says fewer than seven, VA.gov and Fluent say up to five. Choice: five, the stricter figure, since
  the radio preset is meant for a few visible options.

## Comparable systems surveyed (learned, not used)

- W3C APG (two pages), USWDS, VA.gov Design System, NN/G, Fluent 2, Material Design 3.

## Gaps (named, not closed)

- Arrow-key behavior in each engine is verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- The radio preset does not ship a clear-selection control; that is a separate decision for the caller.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
