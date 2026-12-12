/**
 * Instrument model: symbol, currency, tick size, lot size and session calendar.
 *
 * Pure TypeScript, no React. Tick size is an integer count of the currency's
 * minor units (decision D8), so price rounding is exact. Lot size is an integer
 * count of shares or contracts. The session calendar lists open windows per
 * weekday in minutes from midnight in the exchange's own time; time zone
 * conversion is out of scope here and is a named gap.
 */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface SessionWindow {
  weekday: Weekday;
  openMinute: number; // minutes from local midnight, 0..1439
  closeMinute: number; // exclusive, 1..1440, must be greater than openMinute
}

export interface Instrument {
  readonly symbol: string;
  readonly currency: string;
  readonly tickSizeMinor: bigint; // > 0, in minor units of currency
  readonly lotSize: bigint; // > 0, shares or contracts
  readonly sessions: readonly SessionWindow[];
}

/** Validate an instrument. Throws on any invalid field. Returns the instrument for chaining. */
export function defineInstrument(i: Instrument): Instrument {
  if (i.symbol.trim().length === 0) throw new Error("Symbol is required");
  if (i.tickSizeMinor <= 0n) throw new Error(`Tick size must be positive: ${i.tickSizeMinor}`);
  if (i.lotSize <= 0n) throw new Error(`Lot size must be positive: ${i.lotSize}`);
  for (const w of i.sessions) {
    if (w.openMinute < 0 || w.openMinute > 1439)
      throw new Error(`Open minute out of range: ${w.openMinute}`);
    if (w.closeMinute <= w.openMinute || w.closeMinute > 1440) {
      throw new Error(`Close minute must be after open and at most 1440: ${w.closeMinute}`);
    }
  }
  return i;
}

/** Round a price (minor units) to the nearest tick, half away from zero. Exact. */
export function roundToTick(priceMinor: bigint, tickSizeMinor: bigint): bigint {
  if (tickSizeMinor <= 0n) throw new Error("Tick size must be positive");
  const negative = priceMinor < 0n;
  const abs = negative ? -priceMinor : priceMinor;
  const ticks = abs / tickSizeMinor;
  const remainder = abs % tickSizeMinor;
  const up = remainder * 2n >= tickSizeMinor ? ticks + 1n : ticks;
  const rounded = up * tickSizeMinor;
  return negative ? -rounded : rounded;
}

/** True when a quantity is a positive whole number of lots. Pure. */
export function isValidQuantity(quantity: bigint, lotSize: bigint): boolean {
  return quantity > 0n && lotSize > 0n && quantity % lotSize === 0n;
}

/** True when a minute-of-week instant (weekday and minute) falls inside any session window. Pure. */
export function isInSession(instrument: Instrument, weekday: Weekday, minute: number): boolean {
  return instrument.sessions.some(
    (w) => w.weekday === weekday && minute >= w.openMinute && minute < w.closeMinute,
  );
}
