# Research: double entry journal tables (journal entries with a debit and a credit each, and an unbalanced entry flagged with its difference)

Bead: scaffold-rx1.4.13.8 (catalog component Double-entry journal tables). Retrieved 2026-12-12: each page below was
fetched in full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia double-entry accounting (https://www.investopedia.com/terms/d/double-entry.asp):

- "Debits and credits must balance in a double-entry system."
- "the sum of all debits must equal the sum of all credits."

MDN table element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table):

- "represents tabular data"

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."

## Findings and decision

1. An entry balances only when its rounded debit and credit are equal (entryBalance). The difference is shown as "Off by
   N" beside the entry, never hidden.
2. Each row carries data-balanced so the state is available to styling and tests without reading the text.
3. An empty journal says so for the period. Loading and error are a status region and an alert.
4. The journal has no header row: the existing row contract (the first tr carries data-balanced) is kept, so the column
   names are not in the table. This is a named gap.

## Conflict and choice

Accounting texts state the rule that debits and credits must balance; the preset follows it and reports the difference
rather than rounding it away.

## Responsive behaviour

Root is an inline-size container named journal. From md the cell padding grows from 8px to 12px.

## Dark-theme token mapping

The root colours its text with --ds-text and sets no hard-coded colour, so the surface is inherited from the page. Light
and dark stories flip through [data-theme="dark"]: only surfaces, borders and text change, and brand and semantic hues
stay constant (plan D4). Contrast per token pair in dark theme is not measured in this record.

## Browser notes

Container queries (size): caniuse lists the first supported versions as Chrome 106, Safari 16.0 and Firefox 110
(https://caniuse.com/css-container-queries: "✅ 106 - 158 : Supported", "✅ 16.0 - 27.1 : Supported", "✅ 110 - 161 :
Supported"). The root is an inline-size container; below those versions the base layout applies, which is one column or
the compact padding, so nothing is hidden. Native table, list, button and section elements are standard in all three
engines. Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behaviour belongs to the
scaffold-rx1.2.16 pass.

## Comparable systems surveyed

- Carbon Design System data table (https://carbondesignsystem.com/components/data-table/usage/): learned, not used.
- GitHub Primer data table (https://primer.style/product/components/data-table/): learned, not used.
- GOV.UK Design System table (https://design-system.service.gov.uk/components/table/): learned, not used.
- Investopedia double-entry accounting (https://www.investopedia.com/terms/d/double-entry.asp): read as domain
  reference, not a design system.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- No header row (see findings); column names for debit and credit are not announced.
- One line per entry; multi-line journal entries are not modelled.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
