# Research: ledger balance summary (opening, posted debits and credits, derived closing, statement difference)

Bead: scaffold-rx1.5.5.4 (catalog component Ledger balance summary). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

Punji TrialBalance (https://design.punji.app/components/trial-balance/index.md):

- "Accounts by debit and credit, a totals row and a "Balanced" or "Out of balance by X" status line"

Lopifi TrialBalance (https://lopifi.com/components/trial-balance):

- "The totals are the rows' sums."
- "a total its own column doesn't reach is flagged with the sum it should have been."

Nasaqui Accounting Ledger (https://docs.nasaqui.com/components/accounting-ledger):

- "TrialBalance proves the books agree"
- "Every amount is an integer in minor units, so a balanced entry is exactly equal."

MDN, dl element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dl):

- "The <dl> HTML element represents a description list."

## Findings and decision

1. The closing balance is derived, not typed: opening plus posted debits minus posted credits, exact in minor units
   (decision D8). Lopifi derives totals from the rows; this summary derives the closing from the totals it is given.
2. When a statement closing is supplied, the summary states the difference (closing minus statement) as "Matches" or
   "Off by X" in words (Punji). It is never forced to agree, so an unmatched difference stays visible (Lopifi flags a
   mismatch rather than hiding it).
3. The figures are a description list, so each name is read with its value (MDN dl).
4. With no statement figure the status says there is nothing to check; the summary does not invent a statement balance.

## Comparable systems surveyed (learned, not used)

- Punji and Lopifi are trial-balance components, and Nasaqui's TrialBalance proves the books agree. They are accounting
  component libraries, the right comparators for a balance check. The DoD asks for three design systems; the deviation is
  stated here. The trial balance table in this catalog already flags an unbalanced ledger; this summary checks the
  derived closing against the statement instead.

## States

Default: opening $1,000.00, debits $650.00, credits $125.50, closing $1,524.50, statement closing $1,524.50, status
"Matches the statement closing balance." The Off story has a statement closing of $1,530.00 and reads "Off by $5.50 from
the statement closing balance." A difference in either direction is stated as a positive amount.

## Keyboard and ARIA

The summary is static. The status line is a `role="status"` paragraph, so a change in the statement figure is announced
politely. There is no control, so no keyboard contract applies.

## Responsive behavior

The root is an inline-size container named "ledger-balance-summary". The figures wrap in a row. From the md breakpoint
(640px) the gap between figures grows from space-4 to space-6 and the row gap from space-2 to space-3.

## Dark-theme token mapping

Labels use --ds-text-muted and values use --ds-text through the shared tokens. The status line uses the inherited text
color; no semantic color marks a difference, so the words carry it. The light and dark stories cover both themes.

## Browser notes

- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The summary takes posted totals from the caller; it does not sum journal lines itself (see the register and journal
  form for line-level figures).
- Tolerance for a known timing difference (for example commission accrual) is not modeled; any difference is stated in
  full (fin-ledger, Swoopr).
- The no-statement case is exercised by the pure function only; the component always shows a statement figure.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
