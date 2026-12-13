# Research: canvas vs SVG chart rendering, two-layer architecture, frame budget

Bead: scaffold-rx1.1 (rs-canvas). Retrieved 2026-12-12 with web_search. Calls for this bead: one in the first pass
(chart systems), one in this pass (frame budget and high-DPI); within the K3 budget of 8.

## Sources and quotes

Frame budget (MDN, this pass):

- Animation performance,
  https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate: "Responsive user
  interfaces have a frame rate of 60 frames per second (fps)."
- How long is too long, https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_long_is_too_long: "the
  content repaints should occur at 60 frames per second (60fps), which is once every 16.7ms. The 16.7 milliseconds
  includes scripting, reflow, and repaint."
- requestAnimationFrame, https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame: the callback
  generally match the display refresh rate (paraphrase), which is 60 Hz as the common case.

High-DPI canvas (MDN and web.dev, this pass):

- devicePixelRatio, https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio: the ratio of "the
  resolution in physical pixels to the resolution in CSS pixels".
- High DPI canvas, https://web.dev/articles/canvas-hidipi: the canvas backing store must be scaled by devicePixelRatio,
  or the drawing is blurred on HiDPI screens.

Comparable chart systems (first pass, learned not used):

- ApexCharts, SVG vs canvas (2026), https://apexcharts.com/blog/svg-vs-canvas-charts/: "The SVG-versus-canvas choice for
  charts is not about which renderer is faster. It is about how many marks you draw, whether users interact with
  individual data points, and whether the chart has to be accessible."
- ApexCharts Strata, https://apexcharts.com/blog/apexcharts-canvas-renderer-strata/: a hybrid. "The layers where SVG
  earns its keep, crisp text and rich interaction, stay SVG; only the data-heavy body layer moves to canvas." The table
  assigns series bodies to canvas and axes and grid to SVG.
- TradeCanvas performance, https://tradecanvas.dev/docs/performance/: "Two canvases — a scene canvas … and a thin top
  canvas for the crosshair, legend and other pointer-tied visuals." The project reports frame cost "flat from 500 to
  100,000 bars". These are the project's own benchmark figures and were not independently reproduced here.
- react-stockcharts, SVG vs canvas note, https://github.com/rrag/react-stockcharts/blob/master/docs/md/SVG-VS-CANVAS.md:
  "When deciding on a web technology for charts ... the decision of performance is bound to come up ... there really is
  no right answer."

## Findings and decision

1. Renderer choice depends on three things (ApexCharts): the number of marks, per-point interaction, and accessibility.
   Series bodies with many marks go to canvas. Axes, labels, tooltips and the data-table alternative stay in SVG or DOM,
   because they are few, need crisp text, and must be read by assistive technology.
2. Two layers (TradeCanvas, Strata): a scene canvas for the series body, and a pointer canvas for the crosshair, readout
   and selection rectangle. Pointer movement redraws only the pointer layer, so the scene is not repainted on every
   mouse move.
3. Frame budget: 60 fps is a frame every 16.7 ms, covering scripting, layout and paint (MDN). The chart performance gate
   (v-perf, k-perf) must draw the 100k-point scene and a pointer update inside that budget on the bench machine. The
   budget is the bench gate, not a claim about any device.
4. HiDPI: the canvas backing store is sized to the CSS size multiplied by devicePixelRatio, and redrawn when the ratio
   changes (MDN, web.dev).
5. Windowing: only the visible index range is drawn. Data beyond the viewport is kept, not drawn (the k-virtual kernel
   supplies the index math).

## Gaps (named, not closed)

- The TradeCanvas and ApexCharts figures are the vendors' own benchmarks. The repo's own bench (k-perf) produces the
  numbers that count; this record does not cite them as proof.
- Canvas text and focus: keyboard and screen-reader access go through the SVG/DOM alternative (the data table and
  summary from describeSeries), which rs-a11y-testing covers.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
