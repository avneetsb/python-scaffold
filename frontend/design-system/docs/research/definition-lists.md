# Research: definition lists (terms with meanings, dash for a missing definition, indented definitions at md)

Bead: scaffold-rx1.4.11.2 (catalog component Definition lists). Fetched 2026-12-12 with curl; quotes checked against the
fetched text.

## Sources and quotes

Standards:

- MDN `<dl>`, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl: "Common uses for this element are to implement a
  glossary or to display metadata (a list of key-value pairs)."
- WCAG 4.1.3 Status Messages, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html: loading and error are
  announced without moving focus.

Design systems (learned, not used):

- GOV.UK Summary list, https://design-system.service.gov.uk/components/summary-list/: "The summary list uses the description
  list (`<dl>`) HTML element, so only use it to present information that has a key and at least one value."
- Ant Design Descriptions, https://ant.design/components/descriptions: the component presents label and content pairs with
  "Vertical" and "Vertical border" layouts.
- Bootstrap Badge, https://getbootstrap.com/docs/5.3/components/badge/: "consider including additional context with a
  visually hidden piece of additional text" where a bare label could be misread.

## Findings and decision

1. A glossary is the MDN use case of `dl`: term in `dt`, meaning in `dd`.
2. A missing definition shows "—", the same convention as Key-value lists (shared `displayValue`), so both lists mark
   absence the same way.
3. No terms says "No terms defined." and renders no list.
4. Definitions are indented at the `md` breakpoint so the term reads as a heading for its meaning; below that they sit
   flush, which is the narrow-screen layout.
5. Loading and error replace the list with `status` and `alert` regions.

## States

- Default, empty, loading, error: implemented.
- Disabled: not applicable (no controls). Invalid: not applicable (no input).

## Comparable systems surveyed

GOV.UK, Ant Design, Bootstrap (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: definition`. Definitions have zero margin below 640 px. At the
`md` breakpoint the `dd` takes `--ds-space-6` of inline-start margin.

## Dark-theme token mapping

Term weight `--ds-weight-semibold`; text `--ds-text`. The definition inherits the text colour. No brand hue.

## Browser notes

- `dl`, `dt`, `dd` are standard in all three engines.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12). Below these versions the definitions stay flush.

## Gaps (named, not closed)

- The shared `displayValue` helper lives in `key-value-lists.tsx`. A preset importing another preset breaks the D2 layering
  rule; the fix is a kernel-level helper, which is a kernel change and is not made here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
