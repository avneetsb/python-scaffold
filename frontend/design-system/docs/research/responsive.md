# Research: container queries, breakpoints per component, fallbacks

Bead: scaffold-rx1.1 (rs-responsive). Retrieved 2026-12-12 with web_search (two calls in total for this bead, within the
K3 budget of 8).

## Sources and quotes

Container queries (MDN, caniuse):

- @container at-rule, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@container: "Baseline Widely
  available ... It's been available across browsers since February 2023." Also: "The `@container` CSS at-rule is a
  conditional group rule that applies styles to a containment context."
- Using container size and style queries,
  https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_size_and_style_queries: "Container
  queries enable you to apply styles to elements nested within a specific container based on the features of that
  container." and "Container queries are similar to media queries. The `@media` at-rule enables applying styles to
  elements based on viewport size or other device characteristics."
- caniuse, size queries, https://caniuse.com/css-container-queries: Chrome supported from 106; Edge partial from 105.
  Other engines were not shown in the retrieved excerpt and are re-checked in rs-browser.

Breakpoints (Material 3, Android):

- Breakpoints, https://m3.material.io/foundations/layout/breakpoints/overview: "Breakpoints are opinionated window sizes
  where a layout changes to match available space, device conventions, and ergonomics (previously window size classes)."
  and when moving across breakpoints, decide which elements to reveal, divide, resize or reposition (paraphrase).
- Scaffold panes, https://m3.material.io/foundations/layout/scaffold/panes: the table gives Compact (1 pane), Medium (1
  or 2), Expanded (2), Large (2), Extra-large (2 or 3).
- Window size classes, https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes: "Window size
  classes categorize the display area available to your app as compact, medium, expanded, large, or extra large.
  Available width and height are classified separately".

Grid (Carbon):

- 2x Grid, https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview: "At breakpoint boundaries,
  mini units divide the screen into a fixed master grid, and multiples of mini units map to fluid grid column widths and
  row heights."
- carbon-design-system grid package, https://github.com/carbon-design-system/carbon/tree/master/packages/grid: the grid
  context and columns are composed by class, and "we probably will want more control over how many columns our layout
  will" have, which is the reason for per-component layout rules.

## Findings and decision

1. Per-component container queries are the primary mechanism (MDN: the query is about the container, not the viewport).
   A component adapts to the space its parent gives it, which matters for dashboards, drawers and split panes where the
   viewport says little.
2. Breakpoint names follow Material 3 window size classes: compact, medium, expanded, large, extra-large. The design
   system maps them to container breakpoints sm, md, lg (and xl where a component needs it). Each component declares its
   own breakpoints on its root.
3. Panes and columns step from one to two or three as width grows (M3 scaffold). Components that split (split panes,
   bento, dashboards) follow that stepping rule.
4. Fallback: viewport media queries apply where container queries are not supported. The support floor is Chrome 106 and
   later (caniuse). Older engines get the single-column layout from the base styles, so content stays reachable.

## Comparable design systems surveyed (learned, not used)

- Material 3 (breakpoints and pane stepping), Carbon (2x grid, column classes), and the Android window size class guide
  above. Primer breakpoints were not retrieved this bead; it is not counted here.

## Gaps (named, not closed)

- Safari and Firefox rows for size container queries are not in the retrieved caniuse excerpt. rs-browser
  (scaffold-rx1.1) owns browser rows and the fallback table.
- Container-query breakpoints per component are chosen in each component's research record, not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
