# Research: range sliders (native range input, slider role, descriptive name, keyboard steps, value text)

Bead: scaffold-rx1.4.6.8 (catalog component Range Sliders). Retrieved 2026-12-12 with one browser search (five results,
snippets only; no page read), within the K3 budget.

## Sources and quotes

Search snippets (2026-12-12):

- MDN ARIA slider role, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/slider_role:
  "The slider role is for range input widgets where the user selects a value from within given minimum and maximum
  values."
- W3C APG slider pattern, https://www.w3.org/WAI/ARIA/apg/patterns/slider/: "A slider is an input where the user selects
  a value from within a given range"; "Right Arrow: Increase the value of the slider by one step."
- accessibility.build slider guide, https://accessibility.build/guides/accessible-slider: "A slider is a value, not two
  states"; the native `<input type="range">` "gives you role="slider", keyboard operation".
- Evinced slider pattern, https://knowledge.evinced.com/web/ui-patterns/slider: "An accessible slider carries the slider
  role, a descriptive name, ..."
- CoreUI range slider accessibility, https://coreui.io/react/docs/6.x/forms/range-slider/accessibility/: WAI-ARIA
  guidance for range sliders (snippet only).

## Findings and decision

1. Native `<input type="range">` with a visible label: the role, keyboard and value come from the platform
   (accessibility.build, MDN).
2. Arrow keys move one step; the step is set by the caller (APG).
3. A descriptive name and a value text that states the value with its unit, not the number alone (Evinced, APG).
4. A slider is for a value, not a yes or no (accessibility.build).
5. For an exact entry, a text field is used instead (see percentage-inputs.md).

## Conflict and choice

- Custom slider (APG pattern) versus native range input: the native input gives keyboard and role for free; a custom
  track is not shipped. Choice: native range input.

## Comparable systems surveyed (learned, not used)

- MDN, W3C APG slider pattern, accessibility.build, Evinced, CoreUI.

## Gaps (named, not closed)

- The APG and accessibility.build pages were not read in full; the keyboard list (Home and End, Page Up and Page Down)
  is taken from the APG pattern and needs the full read before a claim is made on it.
- Native range rendering differs by engine; verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 2 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
