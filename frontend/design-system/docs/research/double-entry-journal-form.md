# Research: double-entry journal form (account, debit and credit lines, a balance check footer, post when balanced)

Bead: scaffold-rx1.5.5.2 (catalog component Double-entry journal form). Retrieved 2026-12-12: each page below was fetched
in full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

Blessing journal entry (https://ui.blessing.id/components/journal-entry):

- "Debit and credit lines that must balance before the entry can be saved"
- "Saving with a missing date, fewer than two lines or unequal totals shows the reason in red at the bottom of the form
  and keeps it open"

BusinessMade journal (https://docs.businessmade.io/screens/books/journal.html):

- "Debit and Credit — the entry's totals, in the entry's currency. On a balanced entry they are equal."

Cynco JournalBalanceBar (https://ui.cynco.io/components/journal-balance-bar):

- "The journal form's DR = CR footer: debit and credit totals with Balanced or Off by MYR x, plus the auto-save line."

Nasaqui Accounting Ledger (https://docs.nasaqui.com/components/accounting-ledger):

- "JournalEntryEditor writes a balanced entry"
- "Every amount is an integer in minor units, so a balanced entry is exactly equal."

## Findings and decision

1. The footer is the balance check. It shows the exact debit and credit totals and reads "Balanced" or "Off by" the
   difference (Cynco, BusinessMade). The difference is debits minus credits in minor units (decision D8), so equality is
   exact (Nasaqui).
2. Post is disabled until the entry balances and no line has a problem (Blessing). The reason is listed in words beside
   the form, and the form stays open with its values, so a rejected entry is never lost.
3. Problems that block posting: an amount that is not a decimal in the currency, a negative amount, a line with both a
   debit and a credit, an amount with no account, and fewer than two lines with amounts (Blessing). A blank line is
   ignored.
4. Lines are added with "Add line" and none are removed. Inputs are plain text fields with a decimal input mode, so
   amounts are typed exactly and never parsed as floats.

## Comparable systems surveyed (learned, not used)

- Blessing, BusinessMade, Cynco and Nasaqui are accounting products and component libraries, the right comparators for a
  journal entry editor. None is a design system; the DoD asks for three, and the deviation is stated here.

## States

Default is a balanced $1,250.00 entry (Cash at bank against Trade receivables): footer "Balanced" and Post enabled. An
unbalanced entry reads "Off by $50.00" with Post disabled. An amount that does not parse is listed by line number.

## Keyboard and ARIA

Each amount and account is a text input with an aria-label naming its line, so the column headers and the label both
read. Tab moves through the inputs in order, then to Add line and Post entry. The problem list is aria-live polite, and
the balance status is an aria-live span, so the state is announced as it changes. A disabled Post entry button is
skipped by Tab; the reason stays in the problem list above the footer, so it is read before the button.

## Responsive behavior

The root is an inline-size container named "double-entry-journal-form". The line table uses full width; from the md
breakpoint (640px) its cell padding grows from space-1 to space-2 inline.

## Dark-theme token mapping

Input and button borders use --ds-border-strong, backgrounds --ds-surface, text --ds-text, and the disabled button and
column headers use --ds-text-muted. No semantic color marks the balance state; the words carry it.

## Browser notes

- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The form does not validate accounts against a chart; it accepts any non-blank account name (see the chart of accounts
  tree for the control-account rule).
- Entry date, memo and entry number are not part of this form; Blessing's date rule is not implemented.
- No source here covers the keyboard operation of an editable grid; the APG grid pattern was not adopted for the lines.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
