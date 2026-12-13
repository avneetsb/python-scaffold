# Research: receipt viewers (the lines of a receipt and its total)

Bead: scaffold-rx1.4.19.6 (catalog component Receipt viewers). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- GOV.UK Design System, summary list (https://design-system.service.gov.uk/components/summary-list/): "Use a summary list to
  summarise information, for example, a user’s responses at the end of a form."
- GOV.UK Design System, table (https://design-system.service.gov.uk/components/table/): "Use the table component to make
  information easier to compare and scan for users."
- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting."
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element."

## Systems surveyed (learned, not used)

- Carbon Design System, data table (https://carbondesignsystem.com/components/data-table/usage/): "Avoid placing data tables
  inside data tables or smaller containers where the information can feel cramped or needs truncation."
- Primer, banner (https://primer.style/product/components/banner/): "Banner is used to highlight important information."
- Polaris, Shopify (https://polaris.shopify.com/components/tables/table): "All app surfaces use Polaris, Shopify's unified
  UI framework built on web components, to deliver a consistent experience across the platform."

No code is copied from any surveyed system.

## Findings and decision

1. A receipt is a short list of lines followed by a total. The lines are an ordered list, one line per item, and the total
   is a sentence after them. The GOV.UK summary list is the closest pattern for a total of answers; it is not used here
   because each line has a description and an amount, which read as one sentence.
2. Totals are exact integer sums in minor units (`receiptTotals`). Lines with a non-integer amount or no description are
   left out of the total and out of the list together, so the two always agree.
3. Amounts are formatted through Intl with the ISO currency code given (default USD). The previous `$` symbol default is
   replaced by the code, because Intl needs a code and the exponent (decimal places) comes from it.
4. The largest line is named in the total sentence, as before.

## States

Default lists the lines and the total inside the region named by the label (and the receipt region, named by its item count
and total). Empty says "No data to show." Loading is a status region. Error is an alert region. Disabled applies through the
surface props. Invalid lines are excluded and not reported; the total always equals the listed lines.

## Keyboard and ARIA

Read-only; no keyboard contract. The outer region is named by the label; the receipt region is named "Receipt of N items,
total <amount>"; lines are list items.

## Responsive behaviour

The root is an inline-size container named "receipt-viewers". From the md breakpoint (640px) the gap between lines grows
from space-2 to space-3 and each line's vertical padding from none to space-1. Below it, the base spacing applies.

## Dark-theme token mapping

Text uses --ds-text and the surface uses --ds-surface through DsSurface; the total uses the muted text token. No semantic
hue is used, so both themes need no override. Light and dark stories cover both.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the base spacing applies.
- Intl.NumberFormat is available in all three engines (MDN, quoted above).
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- A receipt with many lines is not virtualized; the virtualized list kernel is the path if that matters.
- Tax and discounts are not part of this viewer; invoice-previews covers tax.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
