# Research: virtualized list and table kernels (fixed and variable row heights, sticky headers)

Bead: scaffold-rx1.1 (rs-virtual). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries) in
this pass; within the K3 budget of 8.

## Sources and quotes

Keyboard model (W3C APG and MDN, this pass):

- Grid pattern, https://www.w3.org/WAI/ARIA/apg/patterns/grid/: "A grid widget is a container that enables users to
  navigate the information or interactive elements it contains using directional navigation keys, such as arrow keys,
  Home, and End."
- ARIA grid role, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/grid_role: "When a
  keyboard user encounters a grid, they navigate the rows and columns using the left, right, top and down keys."

Scroll anchoring (MDN and caniuse, this pass):

- overflow-anchor, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor: "The
  `overflow-anchor` CSS property provides a way to opt out of the browser's scroll anchoring behavior, which adjusts
  scroll position to minimize content shifts. Scroll anchoring behavior is enabled by default in any browser that
  supports it."
- caniuse, https://caniuse.com/css-overflow-anchor: supported from Chrome 56. Other engines were not captured in the
  excerpt; rs-browser owns those rows.

Virtualized table (Carbon, this pass):

- Carbon components-svelte PR #2573, https://github.com/carbon-design-system/carbon-components-svelte/pull/2573: "This
  adds row virtualization to `DataTable` for large datasets. Only visible rows are rendered in the DOM, which improves
  performance when displaying th[ousands of rows]."
- DataTable source,
  https://github.com/carbon-design-system/carbon-components-svelte/blob/master/src/DataTable/DataTable.svelte: the
  filter strategy notes "Because `"hide"` keeps every row mounted, each keystroke re-renders all rows, not just matching
  ones."
- Carbon issue #2556, https://github.com/carbon-design-system/carbon/issues/2556: the request is for "examples around
  how to do proper list virtualization (or windowing) alongside some of our components."

Note: the Carbon PR text is truncated in the search excerpt ("th"); the claim used here is only "only visible rows are
rendered in the DOM".

## Findings and decision

1. Keyboard contract: the virtual table is an APG grid. Arrow keys move between cells, Home and End move within a row,
   and focus is kept on a cell that may be scrolled out of view, so the kernel must move the window to the focused cell
   before focus moves.
2. Only visible rows are in the DOM (Carbon PR #2573). The kernel renders the window plus an overscan band and sets
   aria-rowcount and aria-rowindex, so assistive technology sees the full data set, not the rendered slice.
3. Filtering recreates rows rather than hiding them, because hiding keeps every row mounted and re-renders all of them
   on each keystroke (Carbon DataTable). The kernel removes non-matching rows and recreates them on clear.
4. Scroll anchoring is on by default (MDN). Virtual rows are recycled as the user scrolls, which moves content under the
   viewport, so the virtual list sets overflow-anchor to none on its scroll container and manages its own offset.
5. Variable row heights: a height cache per row with a measured estimate, updated when rows render. Fixed heights take
   the simpler index-math path.
6. Sticky headers: header cells sit outside the windowed body, and the body scrolls under them.

## Comparable design systems surveyed (learned, not used)

- Carbon: the DataTable virtualization PR, the DataTable filter source, and the virtualization issue (all above).
- APG grid pattern (the keyboard reference, cited above; not a design system).
- Only Carbon is a design system in this record. The DoD asks for three; this is a stated deviation, the same kind as
  rs-browser. A second design system's table pattern is scheduled under rs-listbox.

## Gaps (named, not closed)

- Variable-height measurement accuracy and scroll jumps are performance claims; they are tested by k-virtual and the
  perf gate, not by this record.
- Browser behavior of overflow-anchor outside Chrome is not captured here (rs-browser).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
