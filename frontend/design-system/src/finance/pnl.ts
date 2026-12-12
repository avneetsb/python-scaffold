/**
 * P&L engine: FIFO and average-cost lots for long positions.
 *
 * Pure TypeScript, no React. Every amount is an integer count of minor units
 * (bigint, decision D8). Cost basis is the purchase price times quantity plus
 * the buy fee (fin-pnl research: basis includes the costs of purchase). A sale
 * removes basis by the chosen lot method and realizes proceeds minus removed
 * basis, where proceeds are the sale price times quantity less the sell fee.
 * Partial-lot basis is rounded half away from zero so totals stay exact.
 * Short positions are out of scope and are rejected.
 */

export type LotMethod = "fifo" | "average";

export interface Lot {
  readonly qty: bigint; // > 0
  readonly costMinor: bigint; // total basis for this lot, minor units
}

export interface Position {
  readonly qty: bigint; // total open quantity
  readonly costMinor: bigint; // total open basis
  readonly lots: readonly Lot[];
}

export const EMPTY_POSITION: Position = { qty: 0n, costMinor: 0n, lots: [] };

/** Round num/den to the nearest integer, halves away from zero. den must be positive. */
export function roundDiv(num: bigint, den: bigint): bigint {
  if (den <= 0n) throw new Error("Denominator must be positive");
  const negative = num < 0n;
  const abs = negative ? -num : num;
  const q = abs / den;
  const r = abs % den;
  const rounded = r * 2n >= den ? q + 1n : q;
  return negative ? -rounded : rounded;
}

/** Add a buy: basis = quantity * price + fee. Returns the new position. */
export function buy(pos: Position, qty: bigint, priceMinor: bigint, feeMinor: bigint): Position {
  if (qty <= 0n) throw new Error("Buy quantity must be positive");
  const cost = qty * priceMinor + feeMinor;
  return {
    qty: pos.qty + qty,
    costMinor: pos.costMinor + cost,
    lots: [...pos.lots, { qty, costMinor: cost }],
  };
}

export interface SellResult {
  readonly position: Position;
  readonly realizedMinor: bigint;
  readonly removedCostMinor: bigint;
}

/**
 * Sell `qty` at `priceMinor` with `feeMinor`, removing basis by `method`.
 * Realized = proceeds - removed basis; proceeds = qty * price - fee.
 */
export function sell(
  pos: Position,
  qty: bigint,
  priceMinor: bigint,
  feeMinor: bigint,
  method: LotMethod,
): SellResult {
  if (qty <= 0n) throw new Error("Sell quantity must be positive");
  if (qty > pos.qty)
    throw new Error(`Cannot sell ${qty}: only ${pos.qty} open (shorts are not supported)`);
  const proceeds = qty * priceMinor - feeMinor;

  if (method === "average") {
    const removed = roundDiv(pos.costMinor * qty, pos.qty);
    const remainingQty = pos.qty - qty;
    const remainingCost = pos.costMinor - removed;
    const lots: Lot[] = remainingQty > 0n ? [{ qty: remainingQty, costMinor: remainingCost }] : [];
    return {
      position: { qty: remainingQty, costMinor: remainingCost, lots },
      realizedMinor: proceeds - removed,
      removedCostMinor: removed,
    };
  }

  let toRemove = qty;
  let removedTotal = 0n;
  const remaining: Lot[] = [];
  for (const lot of pos.lots) {
    if (toRemove === 0n) {
      remaining.push(lot);
      continue;
    }
    const take = toRemove < lot.qty ? toRemove : lot.qty;
    const removed = take === lot.qty ? lot.costMinor : roundDiv(lot.costMinor * take, lot.qty);
    removedTotal += removed;
    toRemove -= take;
    const leftQty = lot.qty - take;
    if (leftQty > 0n) remaining.push({ qty: leftQty, costMinor: lot.costMinor - removed });
  }
  const remainingQty = pos.qty - qty;
  const remainingCost = pos.costMinor - removedTotal;
  return {
    position: { qty: remainingQty, costMinor: remainingCost, lots: remaining },
    realizedMinor: proceeds - removedTotal,
    removedCostMinor: removedTotal,
  };
}

/** Unrealized P&L: market value of the open quantity minus its basis. Pure. */
export function unrealized(pos: Position, markPriceMinor: bigint): bigint {
  return pos.qty * markPriceMinor - pos.costMinor;
}
