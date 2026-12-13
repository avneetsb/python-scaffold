# Research: tradebook blotter (virtualized trade rows, per-row selection, header select-all)

Bead: scaffold-rx1.5.4.1 (catalog component Tradebook blotter (virtualized)). Retrieved 2026-12-12: each page below was
fetched in full with curl and its text extracted; every quote is checked verbatim against that extracted text
(whitespace normalized). Tradebook-domain quotes are carried from docs/research/finance/fin-tradebook.md, and the
virtualization facts from docs/research/virtualized-tables.md.

## Sources and quotes

- Carbon Design System, data table usage (https://carbondesignsystem.com/components/data-table/usage/): "The user can
  select all rows at once by selecting the checkbox in the column header." and "Users can perform a single action or
  batch actions against selected items."
- W3C APG, grid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/grid/): "If a grid supports selection of cells, rows,
  or columns, the following keys are commonly used for these functions." and "Shift + Space : Selects the row that
  contains the focus."
- MDN, ARIA grid role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/grid_role): "The
  grid role is for a widget that contains one or more rows of cells. The position of each cell is significant and can be
  focused using keyboard input."
- W3C WCAG 2.2, Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): "uses the
  larger 44 by 44 CSS pixel measure as its threshold size."
- Carried from fin-tradebook.md, TraderSync (learned, not used): "The header checkbox selects all filtered trades."
- Carried from fin-tradebook.md, Tradervue bulk edit (learned, not used): "Use the checkboxes to select the trades you want
  to edit."

## Systems surveyed (learned, not used)

- Carbon (IBM): data tables with single and batch actions on rows; the header checkbox selects every row (quoted above).
- W3C APG grid: the keyboard contract for a two-dimensional grid. Its selection keys are noted; this preset uses one
  checkbox per row instead of Shift + Space.
- TanStack Virtual (carried from virtualized-tables.md): the windowing approach; no markup or styles from the library.
- Trading-journal products (carried from fin-tradebook.md): TraderSync and Tradervue for selection by row and header.
  No code is copied from any system.

## Findings and decision

1. Rows are 44 px tall, the same as the header strip. The row is the checkbox's target, so the checkbox is 44 by 44 px
   (WCAG 2.2 enhanced target size).
2. Only the rows in view plus overscan are mounted (virtualized table kernel, scaffold-rx1.2.7). A 1000-trade fixture
   mounts 7 rows at the start of the list; scrolling mounts the rows that come into view.
3. Each row has its own checkbox, named "Select T-1001", so selection is explicit per row. The header checkbox is named
   "Select all trades shown" and selects the trades the blotter was given. A filter applied upstream therefore decides
   the set, and the header never selects hidden trades (fin-tradebook decision 3). The header shows an indeterminate
   state when some rows are selected.
4. Money is exact: the price and P&L are formatted from integer minor units with the currency's exponent. An open trade
   (no P&L) reads "Open"; a zero P&L reads "$0.00".
5. The selection count is in a status line, so a change is announced.

## States

Default shows the five sample trades. Empty says "No trades." A trade with no tags reads "No tags". Loading and error are
not part of this preset; the parent renders them.

## Keyboard and ARIA

The body is a grid (role grid, named by the label) with aria-rowcount counting the header. Each row is a row and each
cell a gridcell. The grid's arrow, Home and End keys move the active cell (grid-cells kernel). Checkboxes are reached
with Tab and toggled with Space, which is native checkbox behavior.

## Responsive behavior

The root is an inline-size container named "tradebook-blotter". Below 640 px the table keeps a 42 rem minimum width and
the body scrolls horizontally. From 640 px the minimum width is released and the tracks shrink with the container.

## Dark-theme token mapping

Surface, border and text come from the shared tokens (DsSurface, --ds-surface, --ds-border, --ds-text). The blotter
uses no semantic color, so nothing needs a per-theme override. Light and dark stories cover both themes.

## Browser notes

- Container queries: the md rule relies on them. Carried from order-blotter.md (caniuse, CSS container queries):
  "Size queries in Container Queries provide a way to query the size of a container, and conditionally apply CSS to the
  content of that container." Below the supported versions the table keeps its 42 rem minimum and scrolls.
- The sticky header uses position sticky, which Chrome, Safari and Firefox all support.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The virtualized grid kernel (VirtualGrid) renders no header row, so the column names sit in a presentation strip
  outside the grid. Assistive technology gets no column headers, and aria-rowindex starts at 2 with no row 1. A header
  row inside the kernel is a kernel change. It is reported to the orchestrator and not made here (kernels are not edited
  by this family).
- VirtualGrid moves its active cell index on arrow keys but does not move DOM focus. Keyboard users reach the checkboxes
  with Tab; the grid's own cell movement is a kernel gap, also reported.
- No sorting, column resizing or saved views. Saved views (fin-tradebook) belong to the filter bar, not this preset.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
