# Research: virtualized tables (a long table that draws only the rows in the viewport plus overscan)

Bead: scaffold-rx1.4.13.6 (catalog component Virtualized tables). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

TanStack Virtual introduction (https://tanstack.com/virtual/latest/docs/introduction):

- "It is not a component therefore does not ship with or render any markup or styles for you."
- "At the heart of TanStack Virtual is the Virtualizer"

MDN aria-rowcount (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-rowcount):

- "The aria-rowcount attribute defines the total number of rows in a table, grid, or treegrid."

WAI-ARIA APG grid pattern (https://www.w3.org/WAI/ARIA/apg/patterns/grid/):

- "Control + Home : moves focus to the first cell in the first row."

MDN table element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table):

- "represents tabular data"

## Findings and decision

1. The window is the visible rows plus overscan on each side, clamped to the table (visibleWindow). Only those rows are
   in the DOM; the scroll height is the full row count times the row height.
2. aria-rowcount carries the full count, so a screen reader reports the true size of the table rather than the drawn
   rows. Each drawn row has aria-rowindex.
3. The viewport is a controlled prop (scrollTop); the preset does not own a scroll listener, which keeps it pure and
   testable.
4. Loading, error and empty states replace the window with a status region, an alert and a text message.

## Conflict and choice

TanStack Virtual is headless: it ships no markup and leaves the rendering to the author, so the window maths is kept
here. The kernel VirtualGrid has APG grid semantics (role grid); this preset keeps role table for a read-only list, so
the existing contract is unchanged.

## Responsive behaviour

Root is an inline-size container named virtualized. From md the row padding grows to 12px inline; the viewport height is
a prop, not a breakpoint.

## Dark-theme token mapping

The root colours its text with --ds-text and sets no hard-coded colour, so the surface is inherited from the page. Light
and dark stories flip through [data-theme="dark"]: only surfaces, borders and text change, and brand and semantic hues
stay constant (plan D4). Contrast per token pair in dark theme is not measured in this record.

## Browser notes

Container queries (size): caniuse lists the first supported versions as Chrome 106, Safari 16.0 and Firefox 110
(https://caniuse.com/css-container-queries: "✅ 106 - 158 : Supported", "✅ 16.0 - 27.1 : Supported", "✅ 110 - 161 :
Supported"). The root is an inline-size container; below those versions the base layout applies, which is one column or
the compact padding, so nothing is hidden. Native table, list, button and section elements are standard in all three
engines. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the
scaffold-rx1.2.16 pass.

## Comparable systems surveyed

- Carbon Design System data table (https://carbondesignsystem.com/components/data-table/usage/): learned, not used.
- GitHub Primer data table (https://primer.style/product/components/data-table/): learned, not used.
- GOV.UK Design System table (https://design-system.service.gov.uk/components/table/): learned, not used.
- TanStack Virtual (https://tanstack.com/virtual/latest/docs/introduction): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- Rows are static: no keyboard navigation, so the APG grid key contract (Control + Home above) is not implemented here;
  use VirtualGrid for an interactive grid.
- Rows are 20 CSS pixels by default; they are not interactive, so the 44-pixel target rule does not apply.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
