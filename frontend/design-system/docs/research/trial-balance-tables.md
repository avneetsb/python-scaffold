# Research: trial balance tables (every account's debit and credit with totals, and an unbalanced ledger flagged in an alert)

Bead: scaffold-rx1.4.13.9 (catalog component Trial balance tables). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia general ledger (https://www.investopedia.com/terms/g/generalledger.asp):

- "The trial balance lists all accounts and balances for review."

Investopedia double-entry accounting (https://www.investopedia.com/terms/d/double-entry.asp):

- "the sum of all debits must equal the sum of all credits."

WAI-ARIA APG table pattern (https://www.w3.org/WAI/ARIA/apg/patterns/table/):

- "rowheader if the cell contains title or header information for the row."

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."

## Findings and decision

1. Each account is a row header with its debit and credit. Totals sit in a tfoot row, so the totals are read last, as
   the statement is checked.
2. A ledger is balanced only when the summed debits equal the summed credits (trialBalance). When it is not, an alert
   row in the footer states the difference, and the table carries data-balanced="false".
3. All amounts are integer minor units, summed with rounding for non-finite values as zero.
4. Empty, loading and error states are text, a status region and an alert.

## Conflict and choice

The GOV.UK table pattern right-aligns numbers; the preset keeps them start-aligned (see gaps), so the alert row spans
the three columns.

## Responsive behaviour

Root is an inline-size container named trial. From md the cell padding grows from 8px to 12px.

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
- Investopedia general ledger (https://www.investopedia.com/terms/g/generalledger.asp): read as domain reference, not a
  design system.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- Numeric right alignment (GOV.UK) is not applied.
- No per-account drill-down.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
