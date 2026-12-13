# Research: key-value lists (labelled facts, explicit dash for missing values, container-driven two-column layout)

Bead: scaffold-rx1.4.11.1 (catalog component Key-value lists). Fetched 2026-12-12 with curl; quotes checked against the
fetched text.

## Sources and quotes

Standards:

- MDN `<dl>`, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl: "The `<dl>` HTML element represents a description
  list." and "Common uses for this element are to implement a glossary or to display metadata (a list of key-value pairs)."
- WCAG 1.3.1 Info and Relationships, https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html: "Use code to
  reinforce relationships and information conveyed through presentation."
- WCAG 4.1.3 Status Messages, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html: "status messages can be
  programmatically determined through role or properties such that they can be presented to the user by assistive
  technologies without receiving focus."

Design systems (learned, not used):

- GOV.UK Summary list, https://design-system.service.gov.uk/components/summary-list/: "The summary list uses the description
  list (`<dl>`) HTML element, so only use it to present information that has a key and at least one value." and "Do not use
  it for tabular data or a simple list of information or tasks, like a Task list component."
- Ant Design Descriptions, https://ant.design/components/descriptions: the page lists "Vertical" and "Vertical border"
  layouts for the same key and value content.
- Chakra UI Stat, https://chakra-ui.com/docs/components/stat, is a single headline figure, so it is not used here.
- Carbon Tag, https://carbondesignsystem.com/components/tag/usage/, names status indicators; it is not a key-value pattern.

## Findings and decision

1. Use `dl` with `div` groups, one per key and value pair (MDN; GOV.UK requires a key and at least one value per row).
2. A missing value is shown as an explicit dash "—". GOV.UK's rule is that a row must carry a value, so a blank cell would
   be misread; the dash states that the value is absent.
3. An empty list says "No details recorded." and renders no `dl`. The `dl` is labelled by its `label` prop.
4. Loading and error replace the list with `status` and `alert` regions (WCAG 4.1.3).
5. Tables are not used for two-column facts (GOV.UK: use a table for tabular data only; this is not tabular).
6. Row actions (GOV.UK "change" links) are out of scope for this component.

## States

- Default, empty (no entries), loading, error: implemented.
- Disabled: not applicable. The list has no controls.
- Invalid: not applicable. The list displays data and takes no input.

## Comparable systems surveyed

GOV.UK, Ant Design, Chakra UI, Carbon (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: key-value`. Below 640 px the key sits above its value. At the
`md` breakpoint each `dl > div` becomes a two-column grid, key column one part and value column two parts.

## Dark-theme token mapping

Key weight `--ds-weight-semibold`; text `--ds-text`; the value inherits the text colour. No brand hue is used.

## Browser notes

- `dl`, `dt`, `dd` and CSS grid are standard in Chrome, Safari and Firefox.
- Container queries: caniuse lists Chrome 106+, Safari 16.0+ and Firefox 110+ as supported
  (https://caniuse.com/css-container-queries, fetched 2026-12-12). Before those versions the stacked layout still applies.

## Gaps (named, not closed)

- The Ant Design Descriptions page was fetched but its layout text was not quoted beyond the names of the variants.
- The `aria-describedby` link between a value and a note is not implemented; no note field exists in this component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
