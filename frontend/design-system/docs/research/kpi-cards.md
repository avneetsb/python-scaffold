# Research: KPI cards (one headline number, change from the last period in words, loading and error announced)

Bead: scaffold-rx1.4.11.7 (catalog component KPI cards). Fetched 2026-12-12 with curl; quotes checked against the fetched
text.

## Sources and quotes

Design systems (learned, not used):

- Ant Design Statistic, https://ant.design/components/statistic: "Display statistic number."
- Chakra UI Stat, https://chakra-ui.com/docs/components/stat: "Used to display a statistic with a title and value."
- Bootstrap Badge, https://getbootstrap.com/docs/5.3/components/badge/: "consider including additional context with a
  visually hidden piece of additional text" where a bare figure could be misread.
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Tile text can vary based on the content. It can consist
  of heading text, body text, label text, and include interactive elements."

Standards:

- WCAG 1.4.1 Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not the only way of
  distinguishing information."
- WCAG 4.1.3 Status Messages, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html: loaded and failed figures are
  announced without moving focus.

## Findings and decision

1. The number is the headline; its label is printed above it in the same region (Chakra: a title and a value).
2. The change is a percentage computed by `kpiChange` from the previous period, never typed in.
3. The change is stated in words: "Up 20%", "Down 20%" or "No change". Colour is not the only cue (WCAG 1.4.1), and the words
   make the direction readable without the sign.
4. No previous value, or a previous value of zero, shows no change (the existing `kpiChange` contract).
5. A missing value says "No value yet." (Bootstrap: a bare figure without context may be misread, so the absence is named).
6. Loading and error are announced and hide the figure.

## States

- Default, empty (value null), loading, error: implemented.
- Disabled: not applicable (display only). Invalid: not applicable (no input).

## Comparable systems surveyed

Ant Design, Chakra UI, Bootstrap, Carbon (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: kpi`. The headline figure is `--ds-text-xl` below 640 px and
`--ds-text-2xl` at `md`.

## Dark-theme token mapping

Text `--ds-text`; figure weight `--ds-weight-semibold`; the change text inherits the text colour. No brand hue.

## Browser notes

- Standard HTML and inline-size containers. Container queries: Chrome 106+, Safari 16.0+, Firefox 110+
  (https://caniuse.com/css-container-queries, fetched 2026-12-12).

## Gaps (named, not closed)

- The figure is not locale-formatted (no thousands separator). The number-formatting kernel (scaffold-rx1.2.13) is the
  place for it; not used here.
- The KPI wording and the metric-tile sign form differ (see the metric tiles record).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
