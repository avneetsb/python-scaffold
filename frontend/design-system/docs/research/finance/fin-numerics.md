# Research: money, decimal, tick and lot conventions; Intl formatting of currency, percent, bps

Bead: scaffold-rx1.1.13 (rs-fin-numerics). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Formatting (MDN, this pass):

- Intl.NumberFormat constructor,
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat: the
  `currency` option is an ISO 4217 currency code and is required when style is currency, so there is no default (paraphrase)
- Intl.NumberFormat, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat:
  the example `new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(123456.789)` gives
  "123.456,79 €"; the page notes "The Japanese yen doesn't use a minor unit".

Currency exponents (ISO 4217 mirrors, this pass; not the ISO publication itself):

- CardTools, https://cardtools.dev/tools/currency-minor-units/: a table of 178 codes with an "Exponent" column, for
  example "BHD | 048 | 3" (three decimals) and "AED | 784 | 2".
- PayProbe, https://payprobe.io/tools/currency-country-codes: "CLP ... 0 decimals", "GNF ... 0 decimals", "ISK ... 0
  decimals", "JPY ... 0 decimals", "EUR ... 2".

Minor-unit amounts (Stripe, comparable payments API, this pass):

- Supported currencies, https://docs.stripe.com/currencies: "All API requests expect `amount` values in the currency's
  minor unit." and "Currencies are two-decimal currencies unless otherwise specified."
- The Charge object, https://docs.stripe.com/api/charges/object: "A positive integer representing how much to charge in
  the smallest currency unit (e.g., 100 cents to charge $1.00 or 100 to charge ¥100, a zero-decimal currency)."

## Findings and decision

1. Money is an integer count of minor units, with the currency's exponent carried beside it (Stripe). Totals are sums of
   integers. Floating point is never used for a money total (plan D8).
2. The exponent comes from the ISO 4217 table, not a constant of 2. Three-decimal currencies (BHD) and zero-decimal
   currencies (JPY, ISK, GNF, CLP) are common enough that a constant would be wrong (CardTools, PayProbe, Stripe).
3. Display uses Intl.NumberFormat with style "currency" and the ISO code. The fraction digits come from the code, so the
   display matches the exponent. Intl does arithmetic on nothing; the value is already an integer.
4. Percent and basis points: a rate is stored as an integer in basis points (1 bp = 0.01%). Display divides by 10,000
   with a fixed scale, never with binary floats.
5. Tick and lot sizes belong to the instrument (f-instrument). A price is an integer number of ticks, and display
   converts ticks to a price with the tick's decimal places. Quantity is an integer number of lots.

## Comparable systems surveyed (learned, not used)

- Stripe (payments API, minor-unit amounts and zero-decimal currencies).
- The ISO 4217 exponent tables (CardTools, PayProbe). These are mirrors, cited for the exponent values only.
- MDN Intl.NumberFormat is a platform reference, not a design system or product. Counted as the formatting baseline.
- The DoD asks for three comparable systems. Stripe and the two ISO mirrors are the comparators here; none is a design
  system, which is a stated deviation.

## Gaps (named, not closed)

- The exponent values were read from third-party mirrors of ISO 4217. The authoritative ISO 4217 list was not retrieved.
  k-format must ship a snapshot of the table and a test that names the source date. That check is owned by the k-format
  bead, not this record.
- Rounding rules for fees and interest (round half to even versus half up) are a product decision, not a research
  finding. They are an open item for f-money.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
