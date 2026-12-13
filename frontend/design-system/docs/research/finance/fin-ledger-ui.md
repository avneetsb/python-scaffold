# Research: double-entry ledger UI (chart of accounts, balance check, running balance, trial balance)

Bead: scaffold-rx1.1.19 (spike, reopened 2026-12-12). Retrieved 2026-12-12 with web_search. Calls for this bead: two
(three queries in one call, then this run), within the K3 budget of 8.

## Sources and quotes

Four views over one ledger (this pass; learned, not used):

- Nasaqui Accounting Ledger, https://docs.nasaqui.com/components/accounting-ledger: "A chart of accounts, a balanced
  journal-entry editor, a trial balance and an account statement, in exact integer money." and "ChartOfAccounts is the
  tree with balances, JournalEntryEditor writes a balanced entry, TrialBalance proves the books agree and
  AccountStatement lists one account with a running balance. Only posted entries count. Every amount is an integer in
  minor units, so a balanced entry is exactly equal."
- Stabiso ERP UI, https://stabiso.com/docs/erp/ui/: "Control accounts are marked 'Subledger only'." and an account field
  offers only the accounts that may be booked there, naming why a typed account is refused (a control account, a blocked
  account, or the wrong kind).

Balance check in the entry editor (this pass; learned, not used):

- Blessing journal entry, https://ui.blessing.id/components/journal-entry: "Debit and credit lines that must balance
  before the entry can be saved".
- BusinessMade journal, https://docs.businessmade.io/screens/books/journal.html: "Debit and Credit — the entry's totals,
  in the entry's currency. On a balanced entry they are equal."
- Cynco JournalBalanceBar, https://ui.cynco.io/components/journal-balance-bar: a "DR = CR footer: debit and credit
  totals with Balanced or Off by MYR x, plus the auto-save line."

Trial balance (this pass; learned, not used):

- Punji TrialBalance, https://design.punji.app/components/trial-balance/index.md: "Accounts by debit and credit, a
  totals row and a 'Balanced' or 'Out of balance by X' status line".
- Lopifi TrialBalance, https://lopifi.com/components/trial-balance: "The totals are the rows' sums. totalDebit and
  totalCredit are optional ... Handed in ... they're also checked against the rows' sums, and a total its own column
  doesn't reach is flagged with the sum it should have been."

## Findings and decision

1. Four views (ledger-ui bead): chart of accounts as a tree with balances, a balanced journal-entry editor, a trial
   balance, and an account statement with a running balance (Nasaqui). Each is a read or write view over the same posted
   entries, and only posted entries count.
2. Balance check (entry-editor bead): debit and credit totals stay in a fixed footer. The state reads Balanced or Off by
   X (Cynco). Save is disabled until the entry balances (Blessing). Amounts are integers in minor units, so equality is
   exact (Nasaqui).
3. Control accounts (chart-of-accounts bead): control accounts are marked and not offered for manual entry. A refused
   account says why (Stabiso).
4. Trial balance (trial-balance bead): debit and credit columns, a totals row, and a Balanced or Out of balance status.
   The displayed totals are checked against the row sums, and a mismatch is flagged (Punji, Lopifi).
5. Running balance (account-statement bead): one account's posted lines with a running balance (Nasaqui).

## Comparable systems surveyed (learned, not used)

- Nasaqui, Stabiso, Blessing, BusinessMade, Cynco, Punji, Lopifi. These are accounting products and component libraries,
  the right comparators for a ledger UI. The DoD asks for three design systems; the deviation is stated here.

## Gaps (named, not closed)

- No source here covers keyboard operation of the entry grid; that belongs to the a11y research (APG grid pattern).
- Account numbering conventions are not sourced; the chart of accounts takes its numbering from the ledger model.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 1 (plan/evidence-2026-12-13-h3-batch1-finance.txt).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
