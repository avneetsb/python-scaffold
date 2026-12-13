# Research: point-in-time comparison of instruments and metrics (as-of semantics, rebasing, side-by-side table)

Bead: scaffold-rx1.1.22 (rs-fin-compare, open). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three
queries), within the K3 budget of 8. PARTIAL: this record covers as-of semantics, rebasing, and the comparison table.
Snapshot diff, correlation, and spread are not researched here and keep the bead open.

## Sources and quotes

As-of semantics (this pass; learned, not used):

in June can change a value reported in February's 10-K." and each value comes "from the latest filing on or before
that date."

- Arche, https://arche.fi/learn/point-in-time-data: "Point-in-time means 'as it could be known on that date'".
- Xfinlink, https://xfinlink.com/docs/point-in-time: "A point-in-time query returns only what had been published by a
  given date." and three dates appear on responses, each answering a different question: the knowledge time, the as-of
  date requested, and the filing date of the row.

Rebasing and aligned comparison (this pass; learned, not used):

- ApexStock comparison, https://apexcharts.com/apexstock/docs/comparison/: "Every instrument, the primary included, is
  put onto one shared x grid before anything is normalized." and without alignment "a newer listing, a different holiday
  calendar, or one missing day skews the comparison".
- OpenAlgo symbol comparison, https://marketcalls.github.io/openalgo-charts/docs/symbol-comparison/: each comparison
  "has an independent scale", and the pane rebases to percentage while a comparison is on it.
- Linn Software normalized price, https://www.linnsoft.com/techind/normalized-price: "using 100 as the base value for a
  user specified base date/time", with each later bar expressed as "the percent of the base price".

Side-by-side table (this pass; learned, not used):

- Stock Rover table, https://www.stockrover.com/comparing-investments-in-the-table-transcript/: "Each row is a ticker or
  data set. Each column is a metric."
- Venkatesh Prasad comparison dashboard, https://venkateshux.com/portfolio/stock-comparison-dashboard/: a comparison of
  stocks "side by side -- fast, clean, and context-rich".

## Findings and decision

1. As-of semantics (compare-asof bead): every value in a comparison is read as of a chosen date and comes from filings
   on or before that date (Thaler, Xfinlink). Restatements do not change an earlier comparison. The response carries the
   as-of date, the knowledge time, and each row's filing date, so the user sees what the figure could be known as of
   (Arche, Xfinlink).
2. Rebasing (compare-rebase bead): all instruments share one date grid before normalising (ApexStock). The base is a
   user-chosen date set to 100 (Linn). Each comparison has its own scale so one instrument's units cannot move another's
   baseline (OpenAlgo).
3. Side-by-side table (compare-table bead): one row per instrument and one column per metric, with sort and filter
   (Stock Rover). Metrics are side by side in one view, not across tabs (Venkatesh Prasad).

## Comparable systems surveyed (learned, not used)

- Thaler, Arche and Xfinlink (point-in-time data); ApexStock, OpenAlgo and Linn (rebasing); Stock Rover and a
  stock-comparison UX case study (tables). These are financial-data APIs, charting products, and a design case study.
  None is a design system; the deviation is stated here.

## Gaps (named, not closed; bead stays open)

- Snapshot diff (what changed between two as-of dates) is not researched in this record.
- Correlation and spread views are not researched in this record.
- Metric definitions for comparison columns are the metrics beads' concern (see fin-pnl), not restated here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 1 (plan/evidence-2026-12-13-h3-batch1-finance.txt).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
