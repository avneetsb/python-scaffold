/**
 * Number formatting kernel: Intl currency, percent, basis points and
 * tick-aligned prices. Display only (decision D8): every total is computed
 * exactly in bigint minor units by `finance/money.ts`; this module only turns
 * an exact value into a locale string, through `Intl.NumberFormat`.
 *
 * No runtime dependency: the `Intl` API ships with the engine.
 */

import { toDecimalString, type Money } from "../../finance/money";
import { roundToTick } from "../../finance/instrument";

/** Format Money as a currency string using Intl. The fraction digits come from the currency exponent. */
export function formatMoney(m: Money, locale = "en-US"): string {
  const decimal = toDecimalString(m);
  const exponent = decimal.includes(".") ? (decimal.split(".")[1]?.length ?? 0) : 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: m.currency,
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).format(Number(decimal));
}

/** Format a basis-point rate as a percent using Intl. 250 bps is "2.5%". */
export function formatBpsAsPercent(bps: number, locale = "en-US"): string {
  if (!Number.isSafeInteger(bps)) throw new Error(`Basis points must be an integer: ${bps}`);
  return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(
    bps / 10000,
  );
}

/**
 * Format a price (minor units) after aligning it to the tick. The displayed
 * price is always on the tick grid, so the label never shows an unlisted price.
 */
export function formatTickPrice(
  priceMinor: bigint,
  tickSizeMinor: bigint,
  currency: string,
  locale = "en-US",
): string {
  const aligned = roundToTick(priceMinor, tickSizeMinor);
  return formatMoney({ minor: aligned, currency }, locale);
}
