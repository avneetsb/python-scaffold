# Research: dual-thumb range sliders (two thumbs, bounded by each other, tab order fixed, value text)

Bead: scaffold-rx1.4.6.9 (catalog component Dual-thumb Range Sliders). Retrieved 2026-12-12: one browser search (five
results) and one full page read of the W3C APG multi-thumb pattern, within the K3 budget.

## Sources and quotes

W3C APG slider (multi-thumb) pattern, read 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/:

- "In many two-thumb sliders, the thumbs are not allowed to pass one another"; the low thumb's maximum "is limited by
  the current value of the thumb that sets the upper end".
- "Each thumb is in the page tab sequence and has the keyboard interactions described in the Slider Pattern."
- "The tab order remains constant regardless of thumb value and visual position within the slider."
- Each thumb has role slider with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`; dependent `aria-valuemin` and
  `aria-valuemax` are "updated when the value changes".
- if the aria-valuenow value is not user-friendly, the aria-valuetext property is set to a readable string (paraphrase); a visible label
  is referenced by `aria-labelledby`.
- Touch assistive technology "may not yet generate the necessary output"; test on touch devices before production.

accessibility.build slider guide, search snippet, https://accessibility.build/guides/accessible-slider: a
"minimum-and-maximum price filter is the everyday example" of the two-handle range.

Other search results (snippets only): CSS-Tricks two-range-input wrapper,
https://css-tricks.com/multi-thumb-sliders-particular-two-thumb-case/ ("We need two range inputs inside a wrapper ...
the same minimum and maximum value"); Gravity Forms dual-handle guide and DXB slider (product pages, not used as sources
for claims).

## Findings and decision

1. Two thumbs, each a focusable slider with its own label and value (APG).
2. The thumbs cannot cross: the low thumb's maximum is the high thumb's value, and the reverse (APG).
3. Both thumbs stay in the tab sequence in a fixed order; a thumb passing the other does not change the tab order (APG).
4. Each thumb reports `aria-valuenow`, and the bounds update as the other thumb moves (APG).
5. The value is stated in text (for example a price with its currency), via `aria-valuetext` where the number alone is
   not clear (APG).

## Conflict and choice

- A single slider with two thumbs (APG) versus two native range inputs in a wrapper (CSS-Tricks): the APG multi-thumb
  pattern requires each thumb to carry its own slider semantics and bounds, which two native inputs provide. Choice: two
  native range inputs in a labeled group, with the cross bounds enforced in code, which is the APG rule of non-crossing
  thumbs.

## Comparable systems surveyed (learned, not used)

- W3C APG multi-thumb slider (read in full), accessibility.build, CSS-Tricks, Gravity Forms, DXB Slider.

## Gaps (named, not closed)

- Touch-based assistive technology behavior is flagged by APG as untested; it needs a device test (scaffold-rx1.2.16),
  not claimed here.
- The browser search was used for the context; only the APG page was read in full.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
