# Research: Gantt charts (tasks as bars on a shared day axis)

Bead: scaffold-rx1.4.16.2 (catalog component Gantt charts). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- Wikipedia, Gantt chart (https://en.wikipedia.org/wiki/Gantt_chart): "This chart lists the tasks to be performed on the
  vertical axis, and time intervals on the horizontal axis." and "The width of the horizontal bars in the graph shows
  the duration of each activity."
- WCAG 2.2, 1.4.1 Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the
  only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual
  element."
- Highcharts, accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module): "A chart without
  the Accessibility module lacks these features and is interpreted as an image with the chart title in the aria-label
  for the SVG." and "The text description is usually best placed in visible text around the chart, so that all users can
  benefit from knowing what the chart should convey."

## Systems surveyed (learned, not used)

- Frappe Gantt (https://frappe.io/gantt): "Drag tasks to modify their dates, change progress, or explore the popup."
- DHTMLX Gantt (https://dhtmlx.com/docs/products/dhtmlxGantt/): "DHTMLX Gantt highlights critical paths and automatically
  recalculates all interconnected tasks and schedules based on dependencies, constraints, and working calendars."
- Highcharts accessibility module (https://www.highcharts.com/docs/accessibility/accessibility-module)
  Frappe and DHTMLX were read for the task-row and day-axis conventions and for what editing and dependency features they
  add; Highcharts for how the drawing is labelled and described, and for the data-table alternative it offers. No code
  is copied from any surveyed system.

## Findings and decision

1. A Gantt chart is a bar chart with tasks on one axis and time on the other (Wikipedia). The drawing puts one row per
   valid task and places each bar by its start and end day on a shared axis (scale in the chart function).
2. A task is valid when its start and end are finite and the end is on or after the start (validTasks). Invalid tasks
   are not drawn and not counted, so the description and the drawing come from the same list.
3. The accessible name of the drawing is a text description of the task count, the overall span in days and the longest
   task, the form Highcharts recommends for a chart description. The same description is a visible-text alternative
   only for a screen reader; the drawing itself is colour-only (see gaps).
4. Bars take the currentColor fill at 60% opacity, so the bar colour follows the text token of the theme and the
   bar is not a fixed hue (WCAG 1.4.1 is met for the accessible name; the drawing is a single colour; named gap).

## States

Default draws the chart inside the titled region named by the label (ChartFrame, components/chart-frame.tsx). Empty
says "No data to chart." and draws no SVG. Loading is a status region reading "Loading <label>…". Error is an alert
region with the message given. Disabled is inherited from the shared surface (aria-disabled and the disabled class) with
the drawing unchanged. Invalid is not a separate state: invalid tasks are dropped by the data contract in finding 2.

## Responsive behaviour

The root is an inline-size container named "gantt-charts" through ChartFrame. From the md breakpoint (640px) the body
padding is 16px; below it, 8px. The SVG has a fixed viewBox and width 100% with height auto, so it scales to its
container width and keeps its aspect ratio. Label text scales with the drawing; at very narrow widths the labels
become small (see gaps).

## Dark-theme token mapping

The frame colours chart text with --ds-text-muted and gridlines with --ds-border; the surface uses --ds-surface and text
uses --ds-text. Bars use currentColor, which resolves to --ds-text, so the bars flip with the theme. Those tokens flip
under [data-theme="dark"]. Contrast per token pair in dark theme is not measured in this record.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): Chrome "✅ 106 - 158: Supported"; Safari
  "✅ 16.0 - 27.1: Supported"; Firefox "✅ 110 - 161: Supported". Below those versions the body padding stays at 8px;
  the drawing still scales with its container because it uses the width 100% rule, not a container query.
  Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The bars are colour-only for the visual reader; the task figures are in the accessible name and in the per-bar title
  (WCAG 1.4.1 for the visual reader is a named gap).
- The chart has no data-table alternative yet (plan D10 asks for one); the description is the only text alternative.
- Label text is fixed at 10 units in the viewBox and shrinks with the container; very narrow containers make labels hard
  to read.
- Dependencies, critical paths, percent complete and today markers are not drawn. Editing bars by dragging is not
  offered; if it is added, WCAG 2.5.7 requires a single-pointer alternative (see the kanban record).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 4 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
