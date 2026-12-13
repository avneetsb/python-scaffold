# Research: ghost buttons (low emphasis, label, contrast at rest, hover wash)

Bead: scaffold-rx1.4.1.4 (catalog component Ghost Buttons). Retrieved 2026-12-12 with web_search. Calls for this record:
one (three queries), within the K3 budget of 8.

## Sources and quotes

Emphasis and use (this pass; learned, not used):

- Royal London Design System, https://design.royallondon.com/components/button: the ghost button, "sometimes known as
  tertiary, should be used for less prominent actions, links to supporting information and follow-on actions." and
  "Ghost buttons are suitable for sub-tasks on a screen with a Primary button."
- Material Design 3 all buttons, https://m3.material.io/components/all-buttons: high emphasis for the primary action;
  lower emphasis for secondary and tertiary actions that pair with it.
- Android Developers Compose button, https://developer.android.com/develop/ui/compose/components/button: a text button
  "displays text with no background or border."

Label (this pass; learned, not used):

- Material Design 3 buttons, https://m3.material.io/components/buttons/guidelines: the label "should be very brief,
  ideally 1–3 words" and labels should not be truncated or wrapped and should stay fully visible on one line (paraphrase)

Contrast at rest (this pass; learned, not used):

- Orvain UI ghost button accessibility, https://orvain.dev/docs/components/ghost-button/accessibility: the ghost button
  "has no fill until it is hovered", and "its label is the only thing that says it is a control, so that label has to
  read on its own." Every variant and state must meet WCAG 2.2 AA.
- W3C Understanding 1.4.11, https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast: a visual that identifies a
  component must have "a contrast ratio of at least 3:1 against adjacent color(s)".
- Curbcut WCAG 1.4.11, https://www.curbcutaccessibility.com/wcag/1-4-11-non-text-contrast/: a thin pastel outline "often
  lands near 2:1"; the boundary that marks a control must meet 3:1.

## Findings and decision

1. Use (ghost-buttons refine bead): a ghost button is for less prominent and follow-on actions, placed beside a primary
   button (Royal London, M3).
2. Label (ghost-buttons refine bead): one to three words, one line, never truncated or wrapped (M3).
3. Rest state (ghost-buttons refine bead): with no fill, the label is the only cue, so the label text meets 4.5:1
   against the surface (Orvain). A visible edge or icon meets 3:1 when it is the only cue that the control exists (WCAG
   1.4.11, Curbcut).
4. Hover and focus (ghost-buttons refine bead): the hover wash is measured over the background it sits on, and focus is
   visible at 3:1 (Orvain, WCAG 1.4.11).

## Comparable systems surveyed (learned, not used)

- Royal London Design System (component system), Material Design 3 (design system), Android Compose (component library),
  Orvain UI (component docs), W3C WCAG and Curbcut (accessibility references). Three of the five are design systems or
  component libraries.

## Gaps (named, not closed)

- The hover wash opacity is not sourced; the preset takes it from the token set.
- Icon-only ghost buttons follow icon-buttons.md for their accessible name.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
