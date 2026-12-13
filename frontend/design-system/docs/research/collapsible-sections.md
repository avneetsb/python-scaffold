# Research: collapsible sections (one titled block that shows or hides its content, disabled, empty, loading and error states)

Bead: scaffold-rx1.4.17.2 (catalog component Collapsible sections). Retrieved 2026-12-12 by full page reads of the W3C
ARIA Authoring Practices disclosure pattern, the Primer Details documentation and the GOV.UK Design System details
component page, with the WCAG 2.2 target size pages.

## Sources and quotes

W3C APG disclosure pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/):

- "The element that shows and hides the content has role button."
- "When the content is visible, the element with role button has aria-expanded set to true."
- "Enter: activates the disclosure control and toggles the visibility of the disclosure content."
- Space activates the disclosure control and toggles the visibility of the disclosure content (paraphrase)

Primer Details (read in part, 2026-12-12, https://primer.style/components/details):

- "The details component can reveal additional information by using a button to toggle between hidden and visible. It
  includes a summary followed by the content that's hidden or visible."

GOV.UK Design System details (read in full, 2026-12-12, https://design-system.service.gov.uk/components/details/):

- "Use the details component to make a page easier to scan when it contains information that only some users will need."
- "Do not use the details component to hide information that the majority of your users will need."

WCAG 2.2 target size, minimum (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html):
"The size of the target for pointer inputs is at least 24 by 24 CSS pixels, except when:"

WCAG 2.2 target size, enhanced (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):
"Make custom targets at least 44 by 44 pixels."

## Findings and decision

1. This is an APG disclosure: one button, one region. The button is `aria-expanded` and controls the region by id. The
   region is `role="region"` labelled by the button; it is present only when open.
2. Primer's details component uses the same shape: a button toggles hidden and visible content. GOV.UK says the
   pattern suits information that only some users need, so the default is closed.
3. The toggle reports its new state through `onToggle`, which the existing tests and callers rely on.
4. Disabled uses the native `disabled` attribute, so the button is not in the tab order and does not toggle.
5. Empty content ("No content to show.") is shown in the region when open. Loading and error replace the content
   inside the region, as a status and an alert, so a closed section makes no announcement.
6. The title button is at least 44 by 44 CSS pixels.

## Keyboard and ARIA contract (APG)

- Tab and Shift+Tab move to the title button.
- Enter and Space toggle the button.
- Button: `aria-expanded`, `aria-controls` to the region; the region is labelled by the button.

## Responsive behaviour

- Root is an inline-size container named `collapsible`. From 640 CSS pixels (md), the title button gets wider
  horizontal padding. Below that, the base padding applies.

## Dark-theme token mapping

- The component sets no colour; the title and content inherit the page text colour (`--ds-text` in both themes).
- Dark theme flips the surface and border tokens in the page; nothing here is hard-coded.

## Browser notes

- Native button, `aria-expanded`, `aria-controls` and `disabled` are supported in Chrome, Safari and Firefox.
- Container queries: caniuse (fetched 2026-12-12, https://caniuse.com/css-container-queries) lists size container
  queries as supported in Chrome 106 and later, Safari 16.0 and later, and Firefox 110 and later. Below those, the base
  padding applies.
- The cross-engine keyboard pass is tracked under scaffold-rx1.2.16. It was not run in a browser in this session.

## Comparable systems surveyed

- Primer Details (above): button toggles hidden and visible content.
- GOV.UK details (above): closed by default; for information only some users need.
- W3C APG disclosure (above): the reference pattern for the button and region.
- Native `<details>` element (MDN) was considered and not used, because the component needs `onToggle` and an
  `aria-controls` relation that the native element does not give directly.

## Decision and reason

The component is an APG disclosure built on a button and a region, not on `<details>`. The state callback and the
loading and error states need JavaScript control. Native `<details>` would give the toggle without script but would not
report state changes through a callback.

## Gaps (named, not closed)

- ExpandablePanels (expandable-panels.md) uses the same disclosure logic inside a bordered card. The two presets are
  separate files because a preset may not import another preset (D2). A shared disclosure kernel would remove the
  duplication; that change is outside this family and is reported, not made.
- Screen reader behaviour was not tested with a real assistive technology in this session.
- No explicit focus style was added; the browser default applies.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
