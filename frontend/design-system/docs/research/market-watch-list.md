# Research: market watch list (symbols with last price, change and percentage change, filter by symbol)

Bead: scaffold-rx1.5.2.5 (catalog component Market watch list). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting."
- Stripe, supported currencies (https://docs.stripe.com/currencies): "All API requests expect amount values in the
  currency's minor unit." and "Currencies are two-decimal currencies unless otherwise specified."
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information".
- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html): "Labels or
  instructions are provided when content requires user input".

## Systems surveyed (learned, not used)

- The financial ticker record (financial-tickers.md) covers the quote-strip comparators (Carbon, Primer, Polaris). The watch
  list is a filterable list rather than a strip, so the same change rule is reused, not the layout. The DoD asks for three
  design systems; the deviation is stated here. No code is copied.

## Findings and decision

1. Change is the last price less the previous close, exact in minor units. Percentage change is the change as basis points
   of the previous close, rounded half away from zero, so no float enters the figure (decision D8).
2. A symbol with no previous close (zero) shows "no previous close" in place of a percentage, as the ticker record does.
3. The change is written as a signed amount, a signed percentage and a direction word (up, down, flat), so color is not the
   only cue (WCAG Use of Color).
4. The filter is a labeled search field and a case-insensitive match on the symbol. The count of shown symbols is in role
   status, so the filter's effect is announced.
5. Money is shown through Intl (formatMoney) on the currency's exponent (Stripe, MDN Intl.NumberFormat).

## States

Default shows three symbols: ACME up 2.5%, GLOBEX down 10%, and INITECH with no previous close. Empty says "No symbols on the
watch list." A filter that matches nothing says "No symbol matches" with the filter text.

## Keyboard and ARIA

The filter is a search input with a visible label "Filter symbols". The list is named by the label. Each row is a list item
with four spans, and the direction is an attribute, not the only signal. The count is in role status.

## Responsive behavior

The root is an inline-size container named "market-watch-list". From the md breakpoint (640px) the row gap grows from
space-2 to space-3. Rows follow the container width.

## Dark-theme token mapping

Text, borders and the search field use the shared tokens. The direction is written in words, so no semantic color is used
and nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the row gap stays at the base value.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The list does not stream: new last prices need the streaming value kernel, which is not wired here.
- The percentage is shown to two decimal places at most (Intl), which matches the basis-point grid.
- Instrument tick size is not applied to the last price; the caller supplies minor units.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 5 (plan/evidence-2026-12-13-h3-batch5*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
