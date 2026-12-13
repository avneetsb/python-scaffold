# Research: metric tiles (one measure, unit, signed change computed from the previous period)

Bead: scaffold-rx1.4.11.8 (catalog component Metric tiles). Fetched 2026-12-12 with curl; quotes checked against the fetched
text.

## Sources and quotes

Design systems (learned, not used):

- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Tile is a component that can contain various content and
  nested components and can have interactive functions."
- Ant Design Statistic, https://ant.design/components/statistic: "Display statistic number."
- Bootstrap Badge, https://getbootstrap.com/docs/5.3/components/badge/: "consider including additional context with a
  visually hidden piece of additional text."
- Chakra UI Stat, https://chakra-ui.com/docs/components/stat: "Used to display a statistic with a title and value."

Standards:

- WCAG 1.4.1 Use of Color, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html: "Color is not the only way of
  distinguishing information."
- WCAG 4.1.2 Name, Role, Value, https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html: "the name and role can be
  programmatically determined".

## Findings and decision

1. The tile is a region named by its label (Carbon: a tile is a flexible container; the name is the label).
2. The value is printed with its unit as text ("240 orders"), so the unit is not implied by colour or position.
3. The change is the signed whole percentage computed by `kpiChange` (never typed in). The sign ("+", "−") is the text cue;
   colour is not used alone (WCAG 1.4.1). The direction also sits on the region as `data-direction`.
4. No previous value means no change is printed. A missing value says "No value yet." and shows no change.
5. Loading and error are announced and hide the value.

## Named inconsistency (decision kept)

KPI cards state the change in words ("Up 20%"). Metric tiles keep the signed form ("+20%") because the existing
`tranche6-profiles` test pins it. Unifying the two is a test change outside this leaf and is named as a gap.

## States

- Default, empty (value null), loading, error: implemented.
- Disabled: not applicable (display only). Invalid: not applicable (no input).

## Comparable systems surveyed

Carbon, Ant Design, Bootstrap, Chakra UI (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: metric`. The value is `--ds-text-xl` below 640 px and
`--ds-text-2xl` at `md`.

## Dark-theme token mapping

Text `--ds-text`; value weight `--ds-weight-semibold`. The change text inherits the text colour. No brand hue.

## Browser notes

- Standard HTML and inline-size containers. Container queries: Chrome 106+, Safari 16.0+, Firefox 110+
  (https://caniuse.com/css-container-queries, fetched 2026-12-12).

## Gaps (named, not closed)

- The change wording differs from KPI cards (see the named inconsistency). Aligning them needs an update to
  `tranche6-profiles.test.tsx`.
- The shared `kpiChange` helper lives in `kpi-cards.tsx`; the D2 kernel move is not made here (see Definition lists).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
