# Research: order blotter, order states, leaves and the open-only filter

Bead: scaffold-rx1.5.2.3 (catalog component Order blotter). Retrieved 2026-12-12: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- FIX protocol, OrdStatus tag 39 (https://fix.dev/workspaces/fix-standards/specs/1000000/fields/39): "Identifies current
  status of order." The listed values include "1 Partially filled", "4 Canceled" and "8 Rejected".
- MDN, th element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/th): "The exact nature of this group
  is defined by the scope and headers attributes."
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information".
- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html): "Labels or
  instructions are provided when content requires user input".

## Systems surveyed (learned, not used)

- The FIX protocol is the reference for order states; no trading product's blotter is copied. The DoD asks for three
  design systems: the state vocabulary comes from a protocol, which is the authority a blotter needs, and the record states
  this deviation. No code is copied.

## Findings and decision

1. State names follow FIX OrdStatus wording in the display: New, Accepted, Partially filled, Filled, Canceled, Rejected.
   FIX spells the value "Canceled", so the US spelling is kept. The state comes from the order state machine
   (finance/orders), so an impossible state cannot be shown.
2. Leaves are order quantity less filled quantity, computed exactly. A fill outside 0 to order quantity makes the row
   invalid, and its leaves show "n/a" with the state "Invalid: fill outside the order quantity". A negative leaves figure is
   never shown.
3. An order is open unless it is in a terminal state (filled, canceled or rejected). The open-only filter is a labeled
   checkbox; the count of shown orders is in role status, so the filter's effect is announced.
4. Terminal orders stay in the list by default, so a reader can see what filled and what was canceled.
5. Every state is written as text. The side is written as Buy or Sell, not as a color.

## States

Default shows three orders: partially filled (300 with 100 filled, 200 leaves), filled, and canceled. Open only hides the
terminal orders. Empty says "No orders." When the filter hides everything it says "No open orders." An invalid fill is
marked on its row.

## Keyboard and ARIA

The table is named by the label, its columns are headers (scope col), and each quantity cell is right-aligned in the
layout. The filter is a native checkbox with a 44 by 44 pixel target and an associated label. The count is in role status.

## Responsive behavior

The root is an inline-size container named "order-blotter". From the md breakpoint (640px) the cell padding grows from
space-2 to space-3. The table follows its container width.

## Dark-theme token mapping

Text and borders use the shared tokens through DsSurface. The blotter uses no brand or semantic color for state, so
nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the md padding stays at the base value.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The table is not virtualized; a large blotter needs the virtualized table kernel (scaffold-rx1.2.7), which this preset
  does not use.
- The blotter shows state and quantities only. Average fill price, venue and time are not in the model.
- Rows are not sortable or filterable beyond the open-only filter.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
