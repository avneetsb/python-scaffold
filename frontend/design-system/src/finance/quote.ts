/**
 * Quote change for the ticker and quote components: the change from the previous close as a signed amount and a
 * percentage. These are display values, not stored totals, so they are computed from the quoted prices and rounded to
 * two places. Shared here so no preset imports another preset (decision D2).
 */

import { CURRENCY_EXPONENT, money, type Money } from "./money";

/** A quoted price as Money, rounded to the currency's minor unit. Throws for a currency without an exponent. */
export function quoteMoney(price: number, currency: string): Money {
  const exponent = CURRENCY_EXPONENT[currency] ?? 2;
  return money(Math.round(price * 10 ** exponent), currency);
}

export interface QuoteChange {
  change: number;
  percent: number;
  sign: "+" | "-" | "";
}

/** Change from the previous close: the sign, the absolute change, and the change as a percentage to two places. */
export function quoteChange(price: number, previousClose: number): QuoteChange {
  if (!Number.isFinite(price) || !Number.isFinite(previousClose) || previousClose === 0) {
    return { change: 0, percent: 0, sign: "" };
  }
  const change = Math.round((price - previousClose) * 100) / 100;
  const percent = Math.round(((price - previousClose) / previousClose) * 10000) / 100;
  return { change, percent, sign: change > 0 ? "+" : change < 0 ? "-" : "" };
}

/** Direction word for a change sign: "up" for +, "down" for -, otherwise "flat". */
export function directionOf(sign: string): "up" | "down" | "flat" {
  if (sign === "+") return "up";
  if (sign === "-") return "down";
  return "flat";
}
