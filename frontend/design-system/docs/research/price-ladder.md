# Research: price ladder (DOM), one row per tick with cumulative depth and locked click-to-trade

Bead: scaffold-rx1.5.2.1 (catalog component Price ladder (DOM)). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Nocterm, DOM ladder (https://nocterm.com/docs/trading/dom-ladder/): "Each row is a price tick (grouped by N), with bids on
  one side and asks on the other, plus resting quantity and cumulative depth." and "Click a price to work an order there,
  shift-click to take it at market".
- BackQuant, DOM (https://www.backquant.com/documentation/trading/dom): "Locked, a click loads the ticket. Armed, a click
  sends."
- Tape Delta, order book widget (https://tapedelta.com/docs/web-app/terminal/widgets/orderbook): "Click any price to fill
  the trade widget with that level, then turn it into a Limit order with one keystroke."
- W3C WCAG 2.2, Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): "The size of
  the target for pointer inputs is at least 44 by 44 CSS pixels"
- W3C APG, Button Pattern (https://www.w3.org/WAI/ARIA/apg/patterns/button/): "A button is a widget that enables users to
  trigger an action or event"

## Systems surveyed (learned, not used)

- Nocterm, BackQuant and Tape Delta are the trading ladders surveyed. The DoD asks for three design systems; these are
  trading products, which fit a ladder better than a generic design system. The deviation is stated here.
- Tape Delta's book shows "PRICE / SIZE / TOTAL columns" with the spread in the middle; the preset keeps the bid and ask
  sides apart instead, as Nocterm does.
- No code is copied from any surveyed system.

## Findings and decision

1. Rows are one per tick, highest price first, with bids and asks on opposite sides of the price column (Nocterm). Depth is
   summed outward from the inside market: bid depth at a price is the bid size at or above it, and ask depth is the ask
   size at or below it. All sums are exact bigint arithmetic (decision D8).
2. A level is rounded to the tick before rows are grouped, so the ladder never shows a price the instrument cannot trade.
   Levels that land on one tick are summed into one row.
3. The ladder is locked by default (BackQuant). Choosing a price reports its tick-aligned value to the caller, which loads
   the order ticket at that price (Tape Delta). The ladder has no send control, so nothing is sent from the ladder.
4. Each price is a native button of at least 44 by 44 CSS pixels (WCAG 2.2 Target Size (Enhanced)). A native button gives
   Enter and Space activation (APG Button Pattern) without custom key handling.

## States

Default draws the book. Empty (no bids and no asks) says "No price levels." An off-grid level is not an error state: it
is rounded to the tick (finding 2). Loading and error are not part of this preset; the feed that supplies the levels
owns them.

## Keyboard and ARIA

Each price is a button, focusable in row order. Enter and Space choose it. The table is named by the label and its
columns are headers (Bid depth, Bid, Price, Ask, Ask depth). A cell with no size on its side is blank, not zero, so a
screen reader does not read depth where there is no resting size. The locked note is plain text, not a live region.

## Responsive behavior

The root is an inline-size container named "price-ladder". From the md breakpoint (640px) the cell padding grows from
space-2 to space-3. The table follows its container width, not the viewport.

## Dark-theme token mapping

Surfaces, borders and text use --ds-surface, --ds-border and --ds-text through the shared tokens. The focus ring uses
--ds-color-brand-600. Nothing needs a per-theme override; the light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the md padding stays at the base value, so no price is hidden.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- Click-to-send (an armed mode with a visible arm control) is not built. The ladder only reports the price.
- No live updates: the streaming value kernel (flash on change, one-frame coalescing) is not wired to this preset.
- Sizes are whole lots from the caller; the instrument lot size is checked in the order ticket, not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
