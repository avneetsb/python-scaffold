# Research: general ledger grids (one account's movements with the running balance and a closing figure in the footer)

Bead: scaffold-rx1.4.13.7 (catalog component General ledger grids). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia general ledger (https://www.investopedia.com/terms/g/generalledger.asp):

- "A general ledger represents the record-keeping system for a company’s financial data"
- "The trial balance is checked for errors and adjusted by posting additional necessary entries"

MDN table element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table):

- "represents tabular data"

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."

## Findings and decision

1. Each line carries the balance after it, computed forward from the opening balance (ledgerRows). A non-finite amount
   counts as zero, so a bad line cannot corrupt the running balance.
2. The closing figure is in a tfoot row labelled Closing, so a reader can check the last balance against the statement.
3. With no movements the table keeps the closing row (equal to the opening balance) and a row that says there are no
   movements in the period.
4. Amounts are whole integers in minor units, as the existing contract requires; no currency formatting is applied here.

## Conflict and choice

A ledger is double-entry (debit and credit) in the accounting sense; this preset shows one signed amount per line, which
is the running-balance view. The debit and credit split is in the journal and trial-balance records.

## Responsive behaviour

Root is an inline-size container named ledger. From md the cell padding grows from 8px to 12px.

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

- No debit and credit columns; the running balance is the only view.
- No currency formatting: amounts are integer minor units by contract.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
