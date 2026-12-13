# Research: volume pane (one column per bar, sized by volume, direction in words)

Bead: scaffold-rx1.5.6.6 (catalog component Volume pane). Retrieved 2026-12-13: each page below was fetched in full with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information".
- W3C WCAG 2.2, Non-text Content (https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html): "All non-text content
  that is presented to the user has a text alternative that serves the equivalent purpose".

## Findings and decision

1. Volume is a count of shares or contracts, so the pane sums it as an exact integer: the total is an integer, and the
   largest volume is named with its bar.
2. The column is shaped and colored by the bar's direction (close against open). A rise is hollow and a fall is solid, and
   each column's title says "up" or "down" with its volume, so the direction is not color alone (Use of Color).
3. Each column's title is its text alternative (Non-text Content). The image description gives the number of bars, the
   number rejected, the total and the largest volume with its bar's label.
4. Rejection follows the shared rule: whole-number prices and volume, non-negative volume, and the OHLC bounds.
5. The axis starts at zero and runs to the largest volume, so a column's height is its volume.

## States

Loading and error are ChartFrame states; empty input gives "No data to chart."

## Keyboard and ARIA

No control. Region named by the title; the plot is a role img with the description.

## Responsive behavior

Inline-size container named "volume-pane"; the SVG scales with the container; md breakpoint at 640px.

## Dark-theme token mapping

Rises use --ds-color-success-600 and falls --ds-color-danger-600; the neutral case --ds-text-muted. Light and dark stories
set data-theme.

## Browser notes

- SVG rectangles; not run in a browser in this session.

## Gaps (named, not closed)

- The pane has no axis title; the unit is "volume" in the description only.
- The time label shows only the last bar, as in the price charts.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
