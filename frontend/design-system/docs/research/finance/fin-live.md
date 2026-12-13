# Research: live trading UI conventions (price ladder, order ticket, blotter, positions, risk)

Bead: scaffold-rx1.1 (rs-fin-live). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Order status (FIX protocol, this pass):

- OrdStatus (tag 39), https://fix.dev/workspaces/fix-standards/specs/1000000/fields/39: values "0" New, "1" Partially
  filled, "2" Filled, "3" Done for day, "4" Canceled, "6" Pending Cancel, "8" Rejected, "A" Pending New, "E" Pending
  Replace.
- FIX 5.0 gateway specification (Borsa Italiana MIT202),
  https://www.borsaitaliana.it/borsaitaliana/gestione-mercati/mit202-tradinggatewayfix50specification-bit-issue91.pdf:
  "If an order simultaneously exists in more than one order state, the value with highest precedence is reported as the
  OrdStatus (39)."

Price ladder (this pass; learned, not used):

- Tape Delta order book, https://tapedelta.com/docs/web-app/terminal/widgets/orderbook: bid and ask levels with "PRICE /
  SIZE / TOTAL columns", and "Click any price to fill the trade widget with that level, then turn it into a Limit order
  with one keystroke."
- Nocterm DOM ladder, https://nocterm.com/docs/trading/dom-ladder/: "Each row is a price tick (grouped by N), with bids
  on one side and asks on the other, plus resting quantity and cumulative depth. Click a price to work an order there,
  shift-click to take it at market."
- BackQuant DOM ladder, https://www.backquant.com/documentation/trading/dom: "Locked, a click loads the ticket. Armed, a
  click sends."

Order ticket (this pass; learned, not used):

- Kokoah order ticket, https://kokoah.com/docs/order-ticket: "Press Buy / Long or Sell / Short to open the review, for
  example 'Buy 0.52 ETH at market?'. It repeats the value, leverage, margin" ; the ticket shows "Margin, Liq. price and
  Fees for the order, plus the most important warning."
- alphabench order placement, https://www.alphabench.in/guides/trading/place-an-order: "Options your broker or the
  instrument doesn't support are hidden."
- Ed Chen, FIX order-entry design, https://edwson.com/note-fix-latency-order-entry-design.html: "By the time a trader
  clicks SEND, the ticket must already be valid." and validation runs "against the venue's `SecurityList` message:
  min/max quantity, tick size, session state, margin headroom".

## Findings and decision

1. Order state machine (f-orders): states follow FIX OrdStatus. When an order is in more than one state, the highest-
   precedence state is shown (Borsa Italiana 5.0 spec). Terminal states are Filled, Canceled, Rejected, Expired and Done
   for day.
2. Price ladder (k-listbox navigation, price-ladder bead): one row per tick, grouped by a stated step. Bids and asks sit
   on opposite sides with resting size and cumulative depth (Nocterm, Tape Delta). A click on a price opens the ticket
   at that price; it does not send. Sending a market order from the ladder needs a deliberate second step (shift-click
   or armed mode, BackQuant).
3. Order ticket (order-ticket bead): every field is validated before SEND is enabled. Rules come from the instrument
   (tick size, lot size, session state, quantity limits, margin headroom) (Ed Chen; f-instrument). Unsupported options
   are hidden, not disabled (alphabench).
4. Review step: a buy or sell press opens a review that repeats the order in words and figures, including the worst-case
   cost, margin and the most important warning (Kokoah). The send button names the action and quantity.
5. Armed versus locked: the ladder runs in locked mode by default. Click-to-send requires an explicit arm control that
   shows on screen while it is on (BackQuant).

## Comparable systems surveyed (learned, not used)

- Tape Delta, Nocterm and BackQuant (price ladder and DOM), Kokoah and alphabench (order ticket), and the FIX protocol
  (order status). The DoD asks for three design systems; these are trading products and a protocol, which fit a trading
  record better. The deviation is stated here.

## Gaps (named, not closed)

- Positions with live P&L, risk gauges and the blotter have sources in fin-pnl and fin-analytics; this record covers the
  ladder, ticket and order states only.
- The product choice to lock the ladder by default is a design decision recorded here, to be confirmed in review.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
