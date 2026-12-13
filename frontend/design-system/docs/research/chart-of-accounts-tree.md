# Research: chart of accounts tree (accounts nested by parent, balances rolled up, control accounts marked)

Bead: scaffold-rx1.5.5.1 (catalog component Chart of accounts tree). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

Nasaqui Accounting Ledger (https://docs.nasaqui.com/components/accounting-ledger):

- "ChartOfAccounts is the tree with balances, JournalEntryEditor writes a balanced entry, TrialBalance proves the books
  agree and AccountStatement lists one account with a running balance."

Stabiso ERP UI (https://stabiso.com/docs/erp/ui/):

- "Control accounts are marked "Subledger only"."
- "An account field (a journal line, a bill line, a stock move) offers the accounts that may be booked there"

MDN, details element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details):

- "The <details> HTML element creates a disclosure widget in which information is visible only when the widget is
  toggled into an open state."
- "A summary or label must be provided using the <summary> element."

WAI-ARIA APG tree view pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treeview/):

- "Enter : activates a node, i.e., performs its default action. For parent nodes, one possible default action is to open
  or close the node."

## Findings and decision

1. The tree is built from the account's parent link in the chart (Nasaqui: "the tree with balances"). Each parent shows
   its balance rolled up from its sub-accounts: its own balance plus every child's rolled-up balance, summed exactly in
   minor units (decision D8, `rolledUpBalance`).
2. Control accounts are marked "Subledger only" and their row says why they are not open for manual entry (Stabiso). A
   refused account states its reason in words rather than being hidden.
3. Parents are native disclosure widgets (MDN details). The summary is a focusable control, and Enter or Space toggles
   it with no script. Parents start open so every balance is visible on first render.
4. Keyboard and ARIA are not the APG tree view. The APG pattern (role treeitem, aria-expanded, roving focus, arrow-key
   navigation) was surveyed, not implemented; the native disclosure gives the toggle without the arrow-key contract.

## Comparable systems surveyed (learned, not used)

- Nasaqui (ChartOfAccounts with balances) and Stabiso (control accounts marked "Subledger only") are accounting products
  and ERP UIs, the right comparators for a chart of accounts. The DoD asks for three design systems; the deviation is
  stated here.
- The APG tree view is the reference for the widget role contract; it is not implemented here (see Findings, point 4).

## States

Default shows the four parents open: Assets $6,250.00 (cash $5,000.00 plus receivables $1,250.00), and Liabilities
$500.00. Control accounts 1100 and 2010 carry the "Subledger only" marker. A supplied chart renders in its own currency.

## Keyboard and ARIA

Each parent is a `details` element whose `summary` is focused with Tab and toggled with Enter or Space. Leaf accounts are
rows with no control, so there is nothing to focus. The list is an unlabeled nested list inside the titled region.

## Responsive behavior

The root is an inline-size container named "chart-of-accounts-tree". Nested levels indent by space-4 and from the md
breakpoint (640px) by space-6. Each row wraps; the balance sits at the end of the row.

## Dark-theme token mapping

Codes, kind labels and the "Subledger only" marker use --ds-text-muted; balances use --ds-text with semibold weight.
No semantic color is used, so nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- MDN details: the element is supported in all current engines; the summary toggle is native in each.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The APG tree view keyboard contract (arrow keys, Home and End, type-ahead) is not implemented.
- Account numbering and the kind of each account come from the ledger model; the tree does not validate them.
- Balances are the caller's posted figures; the tree does not compute them from journal lines.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
