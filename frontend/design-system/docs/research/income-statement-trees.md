# Research: income statement trees (revenue and expenses nested by group, with net income computed from the tree)

Bead: scaffold-rx1.4.13.11 (catalog component Income statement trees). Retrieved 2026-12-12: each page below was fetched
in full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

Investopedia income statement (https://www.investopedia.com/terms/i/incomestatement.asp):

- "An income statement shows a business's revenue, expenses, gains, and losses, starting with revenue and ending with
  net income."

Investopedia cash flow statement (https://www.investopedia.com/terms/c/cashflowstatement.asp):

- "The cash flow statement has three key sections: operations, investments, and financing."

GOV.UK Design System table (https://design-system.service.gov.uk/components/table/):

- "When comparing columns of numbers, align the numbers to the right in table cells."

## Findings and decision

1. Net income is computed as revenue total minus expense total from the tree, never typed in (netIncome).
2. Revenue, Expenses and Net income are three lines in a labelled region, each with its whole-cent total.
3. The trees' totals use a private copy of the total helper: a preset may not import another preset (plan D2), so
   balance-sheet-trees is not imported here.
4. With no accounts in either tree the region says there are no accounts for the period; loading and error are a status
   region and an alert.

## Conflict and choice

The statement is summarised here as three totals; the account detail is in balance-sheet-trees. Showing the detail
inside this preset would duplicate that component.

## Responsive behaviour

Root is an inline-size container named income. From md the paragraph padding grows from 4px to 8px block.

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
- Investopedia income statement (https://www.investopedia.com/terms/i/incomestatement.asp): read as domain reference,
  not a design system.

No code is copied from any surveyed system; each is read for behaviour only.

## Gaps (named, not closed)

- Only three lines (revenue, expenses, net income); gains and losses are not modelled.
- Numeric right alignment (GOV.UK) is not applied.
- Contrast of each token pair in dark theme is not measured in this record (per-token contrast checks are scheduled
  separately).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
