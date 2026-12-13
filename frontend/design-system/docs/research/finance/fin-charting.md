# Research: live charting (OHLC updates, subscriptions, pan and zoom, accessible alternatives)

Bead: rs-fin-charting (see plan ids file). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three
queries), within the K3 budget of 8.

## Sources and quotes

Live bar updates (this pass; learned, not used):

- Lightweight Charts realtime example, https://tradingview.github.io/lightweight-charts/examples/data/realtime-updates:
  the example updates the last candle from each tick and simulates real-time data (paraphrase), extending the forming bar's high
  and low with each value.
- TradingView Advanced Charts datafeed,
  https://www.tradingview.com/charting-library-docs/latest/connecting_data/datafeed-api/datafeed-subscriptions/: "A
  dataset is defined by the combination of the following properties: Symbol, Resolution, Currency, Chart type. If any of
  these properties differ, the library treats it as a separate dataset and creates a new subscription".
- ApexStock real-time, https://apexcharts.com/apexstock/docs/realtime-streaming/: "appendData() adds a bar (or updates
  the one currently forming) ... instead of the full teardown and rebuild that update() performs. Use it for tickers and
  any high-frequency feed."

Pan, zoom and crosshair (this pass; learned, not used):

- OpenAlgo Charts, https://marketcalls.github.io/openalgo-charts/docs/interactions/: "Vertical wheel: zoom the time axis
  proportionally around the cursor" and "zoomAnchor: 'right' holds the latest bar still for ordinary wheel input."
- Fractal Chart, https://www.fractalchart.com/docs/03-charting/navigation: "Scroll over the chart to zoom the time scale
  in and out. Drag the chart body to pan left and right through history."
- Deephaven, https://deephaven.io/core/tradingview-lightweight/docs/navigation.md: "Drag the plot area left or right to
  move through time. On a trackpad, a two-finger horizontal swipe does the same".

Accessibility of charts (this pass; learned, not used):

- University of Arizona, https://accessibility.arizona.edu/documents-media/data-visualizations: "Every filter, tab and
  data point people can select must also work with the keyboard, with a visible focus indicator." and "Offer the table
  or spreadsheet version for anyone who cannot use the interactive version."
- Commonwealth of Massachusetts, https://accessibility.mass.gov/training/data-vis/: "Do not use color alone to convey
  meaning" and "Provide a table alternative for the chart".
- ta11y, https://www.ta11y.org/en/learning/web/data-dataviz/charts-and-graphs/: a text alternative has a title, an
  overview, the values, and the presentation (chart type and construction).

## Findings and decision

1. Live updates (chart-live-update bead): the forming bar is updated in place from each tick, and a closed bar is
   appended once. A full rebuild per tick is rejected (ApexStock). Subscriptions are keyed by symbol, resolution,
   currency and chart type; a change in any key is a new subscription (TradingView).
2. Pan and zoom (chart-navigation bead): the wheel zooms the time axis around the cursor. A latest-bar anchor is offered
   for ordinary wheel use, so the newest bar stays in view (OpenAlgo). Drag pans. Keyboard pan and zoom are required,
   with a visible focus indicator (Arizona, Fractal).
3. Accessibility (chart-a11y bead): the chart has a title, a caption that states the trend, and a table alternative with
   a header row (Massachusetts, ta11y). Colour never carries sign alone; the sign is also in text or shape
   (Massachusetts).
4. Rendering: the canvas series body and SVG axes decision in rs-canvas stands, with the 16.7 ms frame gate. This record
   adds the update and interaction rules only.

## Comparable systems surveyed (learned, not used)

- Lightweight Charts, TradingView Advanced Charts, ApexStock (live updates); OpenAlgo, Fractal, Deephaven (navigation).
  These are charting libraries and products, the right comparators for live charting. None is a design system; the
  deviation is stated here.

## Gaps (named, not closed)

- No source here gives a measured frame-rate figure for a given bar count; the 16.7 ms gate is taken from rs-canvas and
  is proved by the k-perf benchmark, not by these sources.
- Library choice is not made here. R3 forbids a third-party runtime dependency, so the chart is built in-house; these
  sources are behaviour references only.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
