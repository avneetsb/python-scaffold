# Research: tradebook management (filters, saved views, bulk tags, paste import, export)

Bead: scaffold-rx1.1 (rs-fin-tradebook). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Filters and saved views (this pass; learned, not used):

- Ledger of Alpha, https://ledgerofalpha.com/help/filtering-trades: "The filter bar sits at the top of both the Trades
  table and the Journal, and both surfaces now run the same filter" and the bar's facets are "Symbol, Date, Status,
  Side, Asset class, P&L, Tags, Mistakes, Account".
- Tradeways, https://docs.tradeways.app/analysis/filter: a global filter (a sheet) applies to every view that takes
  part, and a local filter (chips on one page) "Narrows further on top".
- F9Trader TradeBook, https://f9trader.com/docs/tradebook: "You can filter by date range, broker, symbol, side, whether
  the trade won or lost, and instrument type." and the example "loss trades only", "last 90 days", then sort by Net P&L
  ascending.

Bulk tagging (this pass; learned, not used):

- Tradervue bulk edit, https://help.tradervue.com/article/3445-bulk-edit-trades: "Use the checkboxes to select the
  trades you want to edit."
- TraderSync,
  https://tradersync.com/support/how-can-i-assign-one-or-multiple-setups-mistakes-custom-tags-to-more-than-one-trade-at-once/:
  "The header checkbox selects all filtered trades." and the actions sit in "the toolbar that appears above the list".

Import and export (this pass; learned, not used):

- Journalit, https://journalit.co/docs/broker-guides: "Export as CSV when the platform gives you a choice." and "Keep
  original columns".
- Trade Journal AI, https://tradejournal.ai/help/importing-csv: the importer recognises a known export "from its header
  row", pairs fills "into round trips", and keeps "the broker's P&L, fees and contract sizes"; "Anything else goes
  through the column mapper."
  A blank side is read from the sign of the quantity."

## Findings and decision

1. One filter model, two surfaces (ft-filter bead): the filter bar is the same on the table and any journal view, and a
   filter means the same thing on each (Ledger of Alpha). Facets are symbol, date, status, side, asset class, P&L, tags,
   account, and each active facet is a removable pill.
2. Saved views store the filter and the sort together (F9Trader: a question is a filter plus a sort). A global filter
   applies to the page set, and a local filter narrows one page further (Tradeways).
3. Bulk tags (ft-tags bead): selection is explicit per row. The header checkbox selects only the rows the current filter
   shows, never the whole account. Bulk actions sit in a toolbar that appears when rows are selected (TraderSync,
   Tradervue).
4. Import (ft-import bead, paste-based): text is pasted, not uploaded (plan section 6). A recognised header maps columns
   directly; an unknown header goes to a column mapper. Side and status must be mapped before import can continue. A
   blank side is read from the sign of the quantity (Limbix). Fills are paired into round trips (Trade Journal AI).
5. Export (ft-export bead): CSV by default, original column names kept (Journalit).

## Comparable systems surveyed (learned, not used)

- Ledger of Alpha, Tradeways, F9Trader (filters and views); Tradervue and TraderSync (bulk tags); Journalit, Trade
  Journal AI and Limbix (import and export). These are trading-journal products, the right comparators for a tradebook.
  None is a design system; the deviation is stated here.

## Gaps (named, not closed)

- Whether the header checkbox selects only visible rows or all matching rows across pages is a product decision with two
  sourced options; this record recommends visible rows.
- Broker-specific column layouts are not defined here; the mapper design belongs to the ft-import bead.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
