/**
 * Money and decimal arithmetic for the finance modules (decision D8).
 *
 * A Money value is an integer count of minor units (`bigint`) plus its
 * currency. Totals are exact integer sums; no floating point is used for any
 * amount. The exponent (digits after the decimal point) comes from the ISO 4217
 * table below. Rates are basis points (1 bp = 0.01%). Rounding is half away
 * from zero. Display formatting belongs to Intl, not this module.
 */

/** Minor-unit exponents for the currencies this module knows. Unknown codes are rejected. */
export const CURRENCY_EXPONENT: Readonly<Record<string, number>> = {
  USD: 2,
  EUR: 2,
  GBP: 2,
  CHF: 2,
  INR: 2,
  JPY: 0,
  KRW: 0,
  KWD: 3,
  BHD: 3,
};

export interface Money {
  readonly minor: bigint;
  readonly currency: string;
}

function exponentOf(currency: string): number {
  const e = CURRENCY_EXPONENT[currency];
  if (e === undefined) throw new Error(`Unknown currency exponent: ${currency}`);
  return e;
}

/** Build a Money from an integer count of minor units. Rejects non-integers. */
export function money(minor: bigint | number, currency: string): Money {
  exponentOf(currency);
  if (typeof minor === "number" && !Number.isSafeInteger(minor)) {
    throw new Error(`Minor units must be a safe integer: ${minor}`);
  }
  return { minor: BigInt(minor), currency };
}

/** Parse an exact decimal string such as "123.45" into Money. Rejects extra precision. */
export function fromDecimalString(text: string, currency: string): Money {
  const exp = exponentOf(currency);
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text.trim());
  if (!m || m[2] === undefined) throw new Error(`Not a decimal amount: ${text}`);
  const sign = m[1] === "-" ? -1n : 1n;
  const whole = m[2];
  const frac = m[3] ?? "";
  if (frac.length > exp) throw new Error(`Too many decimal places for ${currency}: ${text}`);
  const padded = frac.padEnd(exp, "0");
  const digits = `${whole}${padded}`;
  return { minor: sign * BigInt(digits), currency };
}

/** Render Money as an exact decimal string with the currency's exponent (no locale). */
export function toDecimalString(m: Money): string {
  const exp = exponentOf(m.currency);
  const negative = m.minor < 0n;
  const abs = negative ? -m.minor : m.minor;
  const digits = abs.toString().padStart(exp + 1, "0");
  const whole = exp === 0 ? digits : digits.slice(0, digits.length - exp);
  const frac = exp === 0 ? "" : digits.slice(digits.length - exp);
  const body = exp === 0 ? whole : `${whole}.${frac}`;
  return negative ? `-${body}` : body;
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new Error(`Currency mismatch: ${a.currency} and ${b.currency}`);
  }
}

export function add(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return { minor: a.minor + b.minor, currency: a.currency };
}

export function subtract(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return { minor: a.minor - b.minor, currency: a.currency };
}

/** Exact sum of a list of amounts in one currency. Empty list needs a currency. */
export function sum(amounts: readonly Money[], currency: string): Money {
  exponentOf(currency);
  let total = 0n;
  for (const a of amounts) {
    assertSameCurrency(a, { minor: 0n, currency });
    total += a.minor;
  }
  return { minor: total, currency };
}

/**
 * Multiply an amount by a rate in basis points, rounding half away from zero.
 * `bps` is an integer: 250 means 2.50%.
 */
export function multiplyBps(a: Money, bps: number): Money {
  if (!Number.isSafeInteger(bps)) throw new Error(`Basis points must be an integer: ${bps}`);
  const product = a.minor * BigInt(bps);
  const divisor = 10000n;
  const quotient = product / divisor;
  const remainder = product % divisor;
  const absRem = remainder < 0n ? -remainder : remainder;
  const roundUp = absRem * 2n >= divisor;
  const step = product < 0n ? -1n : 1n;
  return { minor: roundUp ? quotient + step : quotient, currency: a.currency };
}

/** Compare two amounts in the same currency: -1, 0 or 1. */
export function compare(a: Money, b: Money): -1 | 0 | 1 {
  assertSameCurrency(a, b);
  if (a.minor < b.minor) return -1;
  if (a.minor > b.minor) return 1;
  return 0;
}
