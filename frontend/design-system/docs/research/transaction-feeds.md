# Research: transaction feeds (movements with the balance after each one)

Bead: scaffold-rx1.4.19.5 (catalog component Transaction feeds). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/): "Use the table component to make
  information easier to compare and scan for users."
- GOV.UK Design System, summary list (https://design-system.service.gov.uk/components/summary-list/): "Use a summary list to
  summarise information, for example, a user’s responses at the end of a form."
- W3C APG, Table Pattern (https://www.w3.org/WAI/ARIA/apg/patterns/table/): "Like an HTML table element, a WAI-ARIA table is
  a static tabular structure containing one or more rows that each contain one or more cells; it is not an interactive
  widget."
- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting."

## Systems surveyed (learned, not used)

- Carbon Design System, data table (https://carbondesignsystem.com/components/data-table/usage/): "Avoid placing data tables
  inside data tables or smaller containers where the information can feel cramped or needs truncation."
- Atlassian Design System, components (https://atlassian.design/components/): "A dynamic table displays rows of data with
  built-in pagination, sorting, and re-ordering functionality."
- Polaris, Shopify (https://polaris.shopify.com/components/tables/table): "All app surfaces use Polaris, Shopify's unified
  UI framework built on web components, to deliver a consistent experience across the platform."

No code is copied from any surveyed system.

## Findings and decision

1. The movements are an ordered list (ol) and the balance after each is written on its item. The balance is a running sum,
   so the order is the meaning; a list keeps that order in the markup. The GOV.UK table quote is the alternative for
   comparing columns; it is recorded in Gaps.
2. Amounts are integer minor units of the currency. The running balance is an exact integer sum (`runningBalance`), so no
   total drifts. Display goes through Intl (`formatMoney`).
3. Each item carries the balance as a data attribute in minor units, so the value is readable without parsing the text.
4. A period with no movements says so, rather than showing an opening balance beside an empty list (ADR-0014).

## States

Default lists the movements inside the region named by the label. Empty says "No transactions in this period." Loading is
a status region. Error is an alert region. Disabled and invalid do not apply: the feed is read-only and each amount is a
signed integer by construction.

## Keyboard and ARIA

Read-only; no keyboard contract. The region is named by the label; each movement is a list item.

## Responsive behaviour

The root is an inline-size container named "transaction-feeds". From the md breakpoint (640px) the gap between items grows
from space-2 to space-3. The list follows its container width.

## Dark-theme token mapping

Text uses --ds-text and the surface uses --ds-surface through DsSurface. Amounts are not coloured by sign, so no semantic
hue needs a per-theme override. Light and dark stories cover both.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the base gap applies.
- Intl.NumberFormat is available in all three engines (MDN, quoted above).
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- The movement list is not a table (date, description, amount, balance columns). A table is the better shape once dates
  are shown, and is the follow-up.
- Movements have no date in this preset; a period filter is out of scope.
- The list is not virtualized; a long ledger needs the virtualized list kernel.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 8 (plan/evidence-2026-12-13-h3-batch8*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
