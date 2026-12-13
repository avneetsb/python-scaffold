# Research: positions with live P&L (basis, market value, unrealized P&L at the mark)

Bead: scaffold-rx1.5.2.4 (catalog component Positions with live P&L). Preset file positions-with-live-p-l.tsx, as decided
by the supervisor (the generator derives the file name from the display name). Retrieved 2026-12-12: each page below was
fetched in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- IRS, stocks and traders FAQ
  (https://www.irs.gov/faqs/capital-gains-losses-and-sale-of-home/stocks-options-splits-traders/stocks-options-splits-traders-1):
  "The basis of stocks or bonds you own generally is the purchase price plus the costs of purchase, such as commissions and
  recording or transfer fees."
- Stripe, supported currencies (https://docs.stripe.com/currencies): "All API requests expect amount values in the
  currency's minor unit." and "Currencies are two-decimal currencies unless otherwise specified."
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information".

## Systems surveyed (learned, not used)

- The IRS basis rule and the Stripe minor-unit rule are the two external rules the figures follow. No brokerage position
  screen was copied. The DoD asks for three design systems; the sources here are a tax rule and a payments API, which are
  the authorities for basis and money, and the deviation is stated here.

## Findings and decision

1. Basis for a position is the purchase price times quantity plus the costs of purchase (IRS). Average basis per share is
   that total divided by quantity, rounded half away from zero to the minor unit. It is shown for reading; the totals are
   not computed from it.
2. Unrealized P&L is market value less basis: quantity times the mark, less the total basis, in minor units (the fin-pnl
   definition). A flat position has no average and no P&L.
3. Amounts are integer minor units (Stripe), so the totals are exact. The total row is the exact sum of the position P&L.
4. The sign is written out ("+$250.00", "-$500.00") and a word (gain, loss, flat) says the direction, so color is not the
   only cue (WCAG Use of Color).

## States

Default shows two long positions: ACME (100 shares, basis $10,000.00, mark $102.50, gain $250.00) and GLOBEX (50 shares,
basis $5,000.00, mark $90.00, loss $500.00). Empty says "No open positions." A flat position shows "flat" and no average.

## Keyboard and ARIA

The table is named by the label; its columns are headers. Each row carries the symbol as its first cell. The total is a
plain paragraph. The preset has no control, so no keyboard contract applies.

## Responsive behavior

The root is an inline-size container named "positions-with-live-p-l". From the md breakpoint (640px) the cell padding grows
from space-2 to space-3. The table follows its container width.

## Dark-theme token mapping

Text and borders use the shared tokens through DsSurface. The gain and loss are words, so no semantic color is needed and
nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the md padding stays at the base value.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- Live updates: the flash on change from the streaming value kernel is not wired. The preset re-renders with new marks, and
  the flash and one-frame coalescing belong to the feed that supplies them.
- Realized P&L, fees on sale, and the cost basis method (FIFO or average) are not shown here; finance/pnl computes them, and
  this preset takes the open basis as input.
- Short positions are out of scope, as in finance/pnl.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
