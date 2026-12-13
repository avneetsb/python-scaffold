# Research: vertical lists (stacked rows, count, empty, loading and error states)

Bead: scaffold-rx1.4.12.1 (catalog component Vertical lists). Retrieved 2026-12-12: full page reads of the W3C ARIA
Authoring Practices listbox and WCAG 2.2 pages listed below, with MDN container-query and caniuse support tables, within
the K3 budget.

## Sources and quotes

W3C ARIA APG listbox pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/listbox/):

- "If the listbox supports selection of more than one option, the element with role listbox has aria-multiselectable set
  to true".
- "Home (Optional): Moves focus to first option."

WCAG 2.2 target size, enhanced (read in full, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "Make custom targets at least 44 by 44 pixels."

MDN container queries (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries):

- "Container queries are an alternative to media queries, which apply styles to elements based on viewport size or other
  device characteristics."

Comparable systems surveyed (read, no quote used):

- Fluent 2 layout guidance (https://fluent2.microsoft.design/layout), read in part; it covers the grid, not lists.
- Microsoft Learn layout panels (https://learn.microsoft.com/en-us/windows/apps/design/layout/layout-panels), read in
  full: "The built-in XAML layout panels include RelativePanel, StackPanel, Grid, VariableSizedWrapGrid, and Canvas."
- Polaris resource list (https://polaris.shopify.com/components/lists/resource-list): the fetched page returned the
  shared shell, not list content, so it is not counted as surveyed.

## Findings and decision

1. A static list is a `ul` with an accessible name; the item count is exposed as data for styling and tests (no
   interaction, so no roving focus). Interactive selection would move to the listbox pattern (APG listbox), not this
   component.
2. Each row is at least 44 CSS pixels tall (WCAG 2.2 enhanced target size). Rows are flex containers so the text
   centers vertically.
3. An empty list says so in text; it does not render an empty `ul`.
4. Loading is a status region; an error is an alert region, so both are announced.

## Conflict and choice

- Listbox semantics for every list versus plain list semantics: a list of read-only rows does not need selection state.
  Choice: `ul` plus `li` for read-only rows.

## Responsive behaviour

- The root is an inline-size container named `vlist`. At 640 CSS pixels and above (the `md` breakpoint of the responsive
  kernel), rows get wider horizontal padding. Below that, rows keep the base padding.

## Dark-theme token mapping

- Text uses `--ds-text`; the list uses the surface tokens. No brand hue is used for row text, so only surfaces and text
  flip under `data-theme="dark"`.

## Browser notes

- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12, https://caniuse.com/css-container-queries). Below those versions the base row styles still apply
  and the list stays readable.
- Flex rows: no vendor prefix is needed for the row layout used here.

## Gaps (named, not closed)

- The Fluent 2 layout page was read in part only.
- Cross-engine rendering in Chrome, Safari and Firefox is verified in the cross-engine pass (scaffold-rx1.2.16), not
  here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
