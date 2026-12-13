# Research: stat blocks (one headline figure, unit, non-finite dash, loading and error announced)

Bead: scaffold-rx1.4.11.9 (catalog component Stat blocks). Fetched 2026-12-12 with curl; quotes checked against the fetched
text.

## Sources and quotes

Design systems (learned, not used):

- Ant Design Statistic, https://ant.design/components/statistic: "Display statistic number."
- Chakra UI Stat, https://chakra-ui.com/docs/components/stat: "Used to display a statistic with a title and value."
  The component is a label followed by a value.
- Bootstrap Badge, https://getbootstrap.com/docs/5.3/components/badge/: "Note that depending on how they are used, badges may
  be confusing for users of screen readers and similar assistive technologies."
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Tile text can vary based on the content. It can consist
  of heading text, body text, label text, and include interactive elements."

Standards:

- WCAG 1.4.1 Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not the only way of
  distinguishing information."
- WCAG 4.1.3 Status Messages, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html: a loaded or failed figure is
  announced as a status or alert.

## Findings and decision

1. The label is printed first and the figure second, in one region named by the label (Chakra: label then value).
2. The figure is rounded to a whole number and carries its unit in words ("182 ms"), so the unit is never implied by
   position alone (Bootstrap: add context where a bare number could be misread).
3. A non-finite figure shows "—" and never "NaN" (the existing `statText` contract).
4. A missing figure (null) says "No value yet." so an empty tile is not mistaken for zero.
5. Loading and error are announced and hide the figure, so a stale number is not read as current.

## States

- Default, empty (value null), invalid (non-finite shows dash), loading, error: implemented.
- Disabled: not applicable (display only). Invalid input is not applicable beyond the non-finite dash.

## Comparable systems surveyed

Ant Design, Chakra UI, Bootstrap, Carbon (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: stat`. The figure is `--ds-text-xl` below 640 px and
`--ds-text-2xl` at `md`. The size is set in the stylesheet, not inline, so the container rule can win.

## Dark-theme token mapping

Text `--ds-text`; label and figure both inherit it; weight `--ds-weight-semibold`. No brand hue.

## Browser notes

- `section` with `aria-label` and `aria-busy` is standard in all three engines.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12).

## Gaps (named, not closed)

- The Ant Design Statistic page was fetched but only its one-line description is quoted.
- Locale-aware thousands separators are not applied; `statText` rounds and appends the unit only. Money figures use the
  number-formatting kernel, not this component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
