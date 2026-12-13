# Research: account running-balance register (one account's lines with a balance after each posted line)

Bead: scaffold-rx1.5.5.3 (catalog component Account running-balance register). Retrieved 2026-12-12: each page below was
fetched in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

Nasaqui Accounting Ledger (https://docs.nasaqui.com/components/accounting-ledger):

- "AccountStatement lists one account with a running balance. Only posted entries count."

BusinessMade journal (https://docs.businessmade.io/screens/books/journal.html):

- "Debit and Credit — the entry's totals, in the entry's currency. On a balanced entry they are equal."

MDN, table element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table):

- "The <table> HTML element represents tabular data—that is, information presented in a two-dimensional table comprised
  of rows and columns of cells containing data."

WAI-ARIA APG table pattern (https://www.w3.org/WAI/ARIA/apg/patterns/table/):

- "columnheader if the cell contains a title or header information for the column."
- "rowheader if the cell contains title or header information for the row."

## Findings and decision

1. The register is one account's lines in the order given, each with a debit and a credit. A posted line's balance is the
   balance before it plus its debit minus its credit (Nasaqui running balance). All figures are exact minor units
   (decision D8).
2. Only posted lines move the balance (Nasaqui: "Only posted entries count."). A pending line is still listed so the
   reader sees it, but its balance cell reads "Not posted" and the closing balance skips it.
3. The opening balance and the closing balance are rows in the table: the opening is the first row and the closing is in
   the footer. Both are header rows (APG table pattern), so a screen reader announces the label with the figure.
4. A blank debit or credit cell means there is no amount on that side. It is blank rather than "$0.00" so the eye reads
   the side that carries the amount.

## Comparable systems surveyed (learned, not used)

- Nasaqui (AccountStatement with a running balance) and BusinessMade (journal totals) are accounting products, the right
  comparators for an account register. The DoD asks for three design systems; the deviation is stated here.

## States

Default shows an opening balance of $1,000.00, a $500.00 deposit, a $125.50 card payment, a pending $1,000.00 transfer
that reads "Not posted", and a $25.00 refund. The closing balance is $1,399.50. An empty register shows the opening
balance as its closing balance.

## Keyboard and ARIA

The table sits in the titled region named by the label. Column headers are `th scope="col"`; the opening
and closing labels are `th scope="row"`, per the APG table pattern. There is no control, so no keyboard contract applies.
The register is not a live region; the caller re-renders it.

## Responsive behavior

The root is an inline-size container named "account-running-balance-register". The table is full width; from the md
breakpoint (640px) each cell's inline padding grows from space-2 to space-3.

## Dark-theme token mapping

Headers and the "Not posted" note use --ds-text-muted; the footer rule uses --ds-border; figures use the table's inherited
--ds-text. No semantic color is used, so nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- Dates are shown as the caller supplies them; the register does not parse or sort them.
- Lines are not paged or virtualized; a long statement needs the virtualized table kernel.
- Settlement timing (settled and unsettled balances) belongs to the ledger model, not this register (fin-ledger).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
