# Research: account summary bar (cash, positions value, equity, day P&L, margin used)

Bead: scaffold-rx1.5.2.6 (catalog component Account summary bar). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, dl element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dl): "The <dl> HTML element represents
  a description list."
- Stripe, supported currencies (https://docs.stripe.com/currencies): "All API requests expect amount values in the
  currency's minor unit."
- MDN, Intl.NumberFormat (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat):
  "The Intl.NumberFormat object enables language-sensitive number formatting."
- Kokoah, order ticket (https://kokoah.com/docs/order-ticket): "It repeats the value, leverage, margin, liquidation price,
  fees and your TP/SL", which names margin as a figure shown next to the order value.

## Systems surveyed (learned, not used)

- Kokoah is the one trading product in this record; its ticket shows margin beside value. The account bar is a summary row,
  so the figures and their order come from the account model in finance/ rather than from a product. The DoD asks for three
  design systems; the deviation is stated here. No code is copied.

## Findings and decision

1. Equity is cash plus positions value, exact in minor units (decision D8). The bar derives equity itself; it does not take a
   separately supplied equity figure that could disagree with its parts.
2. Margin used is shown as a share of equity in basis points, rounded half away from zero. When equity is not positive the
   share is "n/a" rather than a division by zero or a negative share.
3. Each figure is a term and a value in a description list (MDN dl), so a screen reader hears the name with the number.
4. Day P&L carries its sign in text ("+$250.00", "-$250.00"), so color is not needed to read it.
5. Money is shown through Intl on the currency exponent, from the minor-unit input (Stripe).

## States

Default shows cash $5,000.00, positions $10,250.00, equity $15,250.00, day P&L +$250.00 and margin 25% of equity. A loss
shows the minus sign. Zero equity shows "n/a" for margin.

## Keyboard and ARIA

The bar is a description list inside the titled region named by the label. There is no control, so no keyboard contract
applies. Figures are not live regions; the caller re-renders them.

## Responsive behavior

The root is an inline-size container named "account-summary-bar". The figures wrap in a row. From the md breakpoint (640px)
the gap between figures grows from space-4 to space-6 and the row gap from space-2 to space-3.

## Dark-theme token mapping

Labels use --ds-text-muted and values use --ds-text through the shared tokens. No semantic color is used for the sign, so
nothing needs a per-theme override. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the wider gap stays at the base value.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- Buying power and the margin requirement rule are not modeled; the bar shows the figures it is given.
- Equity excludes open-order reservations; that rule belongs to the account model, not this preset.
- Figures are not announced when they change; a live summary needs the streaming kernel and a throttle.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
