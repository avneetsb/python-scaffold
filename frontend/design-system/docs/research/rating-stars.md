# Research: rating stars (radio group, per-star text, read-only summary, not color alone)

Bead: scaffold-rx1.4.5.7 (catalog component Rating Stars). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Pattern (learned, not used):

- W3C APG rating radio group example, https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/: an
  illustrative example; "Testing code based on this example with assistive technologies is essential"; Tab moves to the
  checked radio, or to the first if none is checked.
- W3C APG rating slider example, https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-rating/: a slider
  variant; touch assistive technologies may not operate it yet.
- W3C APG radio group pattern, https://www.w3.org/WAI/ARIA/apg/patterns/radio/: the group has a visible label; each
  radio has aria-checked true or false.

Labels and read-only (learned, not used):

- TheUI rating, https://www.theui.dev/docs/rating: an editable rating is "a group of radio buttons"; each star carries
  text "3 of 5"; the group is named by `ariaLabel`; a read-only rating is "a single image with its score in the label,
  so it is read at once instead of star by star"; the score is never conveyed by colour alone (paraphrase).
- UI SDK rating, https://ui-sdk.dev/docs/react/components/rating: half stars with `step={0.5}`, each half a radio named
  "2.5 stars"; touch has no hover preview.
- Compound star rating,
  https://compound.thephoenixgroup.com/latest/components/components/star-rating/accessibility-f6YVLg3B: "Provide clear
  labels describing what is being rated"; use `role="radiogroup"`.
- Material UI rating, https://mui.com/material-ui/react-rating/: a `precision` prop sets the smallest step.

## Findings and decision

1. Editable rating: a radio group with a visible label, arrow keys to move, Space or click to choose (APG, TheUI).
2. Each star has text ("3 of 5"), so the score is not conveyed by icon alone (TheUI).
3. Read-only rating: a single labeled image or text with the score, read at once (TheUI).
4. Scale of five; half stars only with a stated precision (UI SDK, MUI).
5. The score is never color alone; the filled part is a different shape or text (TheUI).

## Conflict and choice

- A radio group (APG radio example) versus a slider (APG slider example): the radio group is the editable pattern screen
  reader users already know, and it works on touch assistive technology; the slider is not used. Choice: radio group.

## Comparable systems surveyed (learned, not used)

- W3C APG (three pages), TheUI, UI SDK, Compound Design System, Material UI.

## Gaps (named, not closed)

- Half-star support is a precision choice; the preset ships whole stars unless the caller sets a step.
- Hover preview on touch is absent by design; the cross-engine check is scaffold-rx1.2.16.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
