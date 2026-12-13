# Research: chart panels (one chart kernel drawn inside a titled, named surface)

Bead: scaffold-rx1.4.20.1 (catalog component Chart panels). Retrieved 2026-12-12: each page below was fetched with curl
and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Carbon Design System, chart types (https://carbondesignsystem.com/data-visualization/chart-types/): "Carbon charts help
  teams communicate data clearly through accurate, accessible, and visually engaging data visualizations."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "Highcharts will
  by default make the text available to a screen reader when these options are set."
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/): "Complex images contain substantial
  information – more than can be conveyed in a short phrase or sentence."
- MDN CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- Carbon Design System, chart types (https://carbondesignsystem.com/data-visualization/chart-types/)
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module)
- W3C WAI, Complex Images tutorial (https://www.w3.org/WAI/tutorials/images/complex/)

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A chart carries information a short label cannot: the W3C tutorial lists graphs and charts among complex images, so
   the chart keeps a text description (`description`, defaulting to the kernel's generated count summary) as its
   accessible name, read by screen readers through the kernel's `role="img"` and `aria-label`.
2. Carbon and Highcharts both give the chart a text alternative a screen reader can read; the module therefore passes
   `description` through to the kernel rather than dropping it.
3. The title is shown twice by design: once as the surface heading (DsSurface) and once inside the SVG (kernel), so the
   SVG keeps its own name when read alone. The module does not add a second data table.

## States

Default draws the chart from `data` or `series` inside the surface. The module renders no loading, error or empty state
of its own: the kernel draws whatever data it is given, and the surface placeholder is not used because the kernel body
replaces it. Disabled is inherited from the shared surface (aria-disabled and the disabled class) with the drawing
unchanged. Invalid does not apply to a read-only chart.

## Responsive behaviour

The root is an inline-size container named "chart-panels"; the body padding is 8px below the md breakpoint (640px) and
16px from it. The rule is built with `containerRule` from kernels/responsive.ts, so the breakpoint is the shared one.
The kernel SVG has a fixed width of its own plus `max-width: 100%` and `height: auto`, so it scales down to the container
and does not overflow it.

## Dark-theme token mapping

The root sets chart text to `--ds-text-muted` and chart gridlines to `--ds-border`, overriding the kernel's fixed greys
through the rule (the same mapping as the chart frame). The surface uses `--ds-surface` and `--ds-text`. Those tokens
flip under `[data-theme="dark"]`. Series colours come from the fixed chart palette (COLOR_GUIDELINES, plan D4) and do
not change between themes. Light and dark stories wrap the component in `data-theme`. Contrast per token pair in dark
theme is not measured in this record.

## Browser notes

Container queries are the mechanism for the padding rule. Engines without container queries keep the base 8px padding,
so nothing is hidden. Cross-engine behaviour belongs to the browser matrix pass, not this record.

## Gaps (named, not closed)

- The kernel's SVG title and the surface heading repeat the same text; a shorter SVG title would need a kernel change,
  which is out of scope for this family.
- The module does not draw a loading, error or empty state; a caller with no data gets the kernel's empty drawing.
- Contrast of the muted text token in dark theme is not measured here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
