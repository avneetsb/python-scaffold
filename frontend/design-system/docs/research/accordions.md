# Research: accordions (stacked sections, one or several open, disabled sections, empty, loading and error states)

Bead: scaffold-rx1.4.17.1 (catalog component Accordions). Retrieved 2026-12-12 by full page reads of the W3C ARIA
Authoring Practices accordion pattern, the Carbon accordion usage and accessibility pages, and the GOV.UK Design System
details component page, with the WCAG 2.2 target size pages for the 44 by 44 pixel rule.

## Sources and quotes

W3C APG accordion pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/accordion/):

- "Each accordion header button is wrapped in an element with role heading that has a value set for aria-level that is
  appropriate for the information architecture of the page."
- "If the accordion panel associated with an accordion header is visible, the header button element has aria-expanded
  set to true. If the panel is not visible, aria-expanded is set to false."
- "Optionally, each element that serves as a container for panel content has role region and aria-labelledby with a
  value that refers to the button that controls display of the panel."
- "Avoid using the region role in circumstances that create landmark region proliferation, e.g., in an accordion that
  contains more than approximately 6 panels that can be expanded at the same time."

Carbon accordion usage (read in full, 2026-12-12, https://carbondesignsystem.com/components/accordion/usage/):

- "Accordions begin by default in the collapsed state with all content panels closed."
- "A user can then independently expand each section of the accordion allowing for multiple sections to be open at once."

Carbon accordion accessibility (read in full, 2026-12-12, https://carbondesignsystem.com/components/accordion/accessibility/):

- "Each accordion is a tab stop. Space or Enter keys expand or collapse accordions, which are collapsed by default."
- "Carbon accordions are not set as headings by default. For improved accessibility, annotate accordions as headings on
  the first occurrence in a product."

GOV.UK Design System details (read in full, 2026-12-12, https://design-system.service.gov.uk/components/details/):

- "Use the details component instead of tabs or an accordion if you only have 1 section of content."

WCAG 2.2 target size, minimum (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html):
"The size of the target for pointer inputs is at least 24 by 24 CSS pixels, except when:"

WCAG 2.2 target size, enhanced (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):
"Make custom targets at least 44 by 44 pixels."

## Findings and decision

1. An accordion is a list of headers, each a button that shows or hides its panel. The header button is wrapped in a
   heading (APG). The component renders `h3`. The heading level is fixed at 3; a level prop is not added, so the level
   choice is recorded as a gap below.
2. `aria-expanded` on the header reports the state. The open panel is a `role="region"` labelled by its header. The
   region role is used for each open panel; APG advises against it when more than about six panels open at once, and
   this component is not built for that size.
3. Single open is the default: opening one section closes the others. `allowMultiple` keeps several open. Carbon
   describes independent expansion, with "multiple sections to be open at once"; the APG pattern allows either.
4. A disabled section uses the native `disabled` attribute, so it is not in the tab order and cannot be opened. Carbon
   lists disabled as an interactive state of the accordion; Primer ActionList states that "Items that are disabled can
   not be clicked, selected, or navigated to." The native rule matches the choice in action-lists.md.
5. Enter and Space act on the focused header through the native button. No arrow-key navigation is added; APG's
   keyboard section for accordions lists Enter, Space and Tab only.
6. Empty, loading and error states replace the list: no sections says so in words, loading uses a status region,
   and an error uses an alert region.
7. Each header is at least 44 by 44 CSS pixels (WCAG 2.2 enhanced target size), set in the container style block.

## Keyboard and ARIA contract (APG)

- Tab and Shift+Tab move between headers; each header is in the page tab sequence.
- Enter or Space toggles the focused header.
- Header: `button`, `aria-expanded`, `aria-controls` to the panel; wrapped in a heading.
- Panel: `role="region"` with `aria-labelledby` the header, only when open.

## Responsive behaviour

- Root is an inline-size container named `accordions`. From 640 CSS pixels (md), headers get wider horizontal padding.
  Below that, the base padding applies.

## Dark-theme token mapping

- Divider between sections: `ds-divide-y`, which uses `--ds-color-neutral-200` and flips in dark theme.
- Header and panel text: `--ds-text` (set by the base page); disabled header uses the browser's disabled text colour,
  not a new token.
- Surfaces and borders come from the page; the component sets no colour of its own.

## Browser notes

- Native buttons with `disabled` and `aria-expanded` work in Chrome, Safari and Firefox.
- Container queries: caniuse (fetched 2026-12-12, https://caniuse.com/css-container-queries) lists size container
  queries as supported in Chrome 106 and later ("✅ 106 - 158: Supported"), Safari 16.0 and later
  ("✅ 16.0 - 27.1: Supported") and Firefox 110 and later ("✅ 110 - 161: Supported"). Below those, the base padding
  applies.
- The cross-engine keyboard pass is tracked under scaffold-rx1.2.16. It was not run in a browser in this session.

## Comparable systems surveyed

- Carbon accordion (usage and accessibility pages, above): collapsed by default, multiple open, tab stop per header.
- GOV.UK details (above): one section only, use details instead of an accordion.
- Primer ActionList (read in part, 2026-12-12, https://primer.style/product/components/action-list/): the disabled rule
  quoted in the findings.
- W3C APG accordion (above).

## Decision and reason

The component is a plain APG accordion with native buttons and a heading wrapper. The APG accordion keyboard
section lists Enter, Space and Tab only (no arrow keys in the fetched text), so no roving model is added. Single open is
the default to keep the existing behaviour; multiple open is opt-in.

## Gaps (named, not closed)

- The heading level is fixed at 3. A level prop is not added; a page with a different outline needs a follow-up.
- Carbon's chevron alignment option (left-aligned chevrons for low vision) is not implemented. The "+" and "−" marks sit
  at the end of the header.
- Screen reader behaviour was not tested with a real assistive technology in this session.
- The focus ring for headers relies on the browser default; no global focus style was added for these buttons.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
