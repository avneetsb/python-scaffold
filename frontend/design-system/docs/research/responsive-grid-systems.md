# Research: responsive grid systems (column count from width, one column when narrow, container-query switch)

Bead: scaffold-rx1.4.12.8 (catalog component Responsive grid systems). Retrieved 2026-12-12: full page reads of the MDN
container-queries guide and the Fluent 2 layout page, with the caniuse container-query table, within the K3 budget.

## Sources and quotes

MDN container queries (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries):

- "Container queries are an alternative to media queries, which apply styles to elements based on viewport size or other
  device characteristics."
- "While container queries apply styles based on the container name or type, container size queries apply styles
  specifically based on the container's dimensions."

Fluent 2 layout (read in full, 2026-12-12, https://fluent2.microsoft.design/layout):

- "In responsive scenarios, consider changing the spacing within components, patterns, and layouts to fit the scale of
  various devices."
- "There is no one-size-fits-all grid behavior."

## Findings and decision

1. The breakpoints (640 and 1024 CSS pixels) come from the responsive kernel, so `columnsFor` and the container rule use
   one set of thresholds. A width below 640 is one column.
2. The grid is driven by the container: the root is an inline-size container named `rgrid`, and the two-or-more column
   layout applies from the `md` container rule (MDN: size queries apply to the container's dimensions).
3. The count is also stated in `data-columns` from the `width` prop, so assistive technology and tests see the count the
   layout was built for. A count that tracks the live container width needs a resize observer; that is not built here.
4. Each item is at least 44 CSS pixels tall.
5. Empty, loading and error states are text, a status region and an alert region.

## Conflict and choice

- Width-prop count (testable, stated) versus live container measurement (responsive at runtime): the prop count is
  used for the stated value and the container rule switches between one column and the stated count. The gap is
  recorded below.

## Responsive behaviour

- One column below 640 CSS pixels in the container; the stated column count from 640 CSS pixels (md).

## Dark-theme token mapping

- Item text uses `--ds-text`; item surfaces use the surface tokens. No brand hue on text.

## Browser notes

- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12, https://caniuse.com/css-container-queries). Below those, the one-column base layout applies.

## Comparable systems surveyed

- Fluent 2 layout (read in full, above). Microsoft Learn layout panels were read for the grid panel names in
  bento-grids.md, not used here.
- Not completed: two further responsive grid systems were not read in full for this component in this session.

## Gaps (named, not closed)

- Live container measurement with a resize observer is not implemented; the count follows the `width` prop.
- Two further responsive grid systems are not surveyed; this record is partial.
- Cross-engine breakpoint behaviour is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
