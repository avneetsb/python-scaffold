import type { ReactNode } from "react";
import { money, sum, type Money } from "../../finance/money";
import { roundDiv, unrealized, type Position } from "../../finance/pnl";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "positions-with-live-p-l";
const CONTAINER_CSS = [
  "[data-positions-with-live-p-l-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-positions-with-live-p-l-root] th, [data-positions-with-live-p-l-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: end; }",
  "[data-positions-with-live-p-l-root] th:first-child, [data-positions-with-live-p-l-root] td:first-child { text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-positions-with-live-p-l-root] th, [data-positions-with-live-p-l-root] td { padding: var(--ds-space-2) var(--ds-space-3); }",
  ),
].join("\n");

/** An open long position as the feed reports it: quantity in whole shares, basis and mark in minor units. */
export interface PositionInput {
  readonly symbol: string;
  readonly qty: number;
  readonly costMinor: number;
  readonly markPriceMinor: number;
}

export interface PositionRow {
  readonly symbol: string;
  readonly qty: bigint;
  /** Average basis per share, rounded half away from zero; null for a flat position. */
  readonly averageMinor: bigint | null;
  readonly markMinor: bigint;
  readonly marketValueMinor: bigint;
  readonly unrealizedMinor: bigint;
}

/**
 * Position rows with the unrealized P&L at the mark price (market value less basis). Exact bigint arithmetic in minor
 * units (decision D8); the average is the only rounded figure, and it is for display. Pure.
 */
export function positionRows(positions: readonly PositionInput[]): PositionRow[] {
  return positions.map((p) => {
    const qty = BigInt(p.qty);
    const costMinor = BigInt(p.costMinor);
    const mark = BigInt(p.markPriceMinor);
    const position: Position = { qty, costMinor, lots: [] };
    return {
      symbol: p.symbol,
      qty,
      averageMinor: qty > 0n ? roundDiv(costMinor, qty) : null,
      markMinor: mark,
      marketValueMinor: qty * mark,
      unrealizedMinor: unrealized(position, mark),
    };
  });
}

/** Total unrealized P&L over the rows, as Money in one currency. Exact. */
export function totalUnrealized(rows: readonly PositionRow[], currency: string): Money {
  return sum(
    rows.map((r) => money(r.unrealizedMinor, currency)),
    currency,
  );
}

function signedMoney(minor: bigint, currency: string): string {
  return `${minor > 0n ? "+" : ""}${formatMoney(money(minor, currency))}`;
}

const DEFAULT_POSITIONS: readonly PositionInput[] = [
  { symbol: "ACME", qty: 100, costMinor: 1000000, markPriceMinor: 10250 },
  { symbol: "GLOBEX", qty: 50, costMinor: 500000, markPriceMinor: 9000 },
];

export interface PositionsWithLivePLProps {
  positions?: readonly PositionInput[];
  currency?: string;
  label?: string;
}

/**
 * PositionsWithLivePL: each open long position with its average basis, mark, market value and unrealized P&L. The
 * sign is written out and the words gain, loss or flat say the direction, so color is not the only cue (WCAG 1.4.1).
 * Totals are exact. Prices update by re-rendering with new marks; the flash on change is not wired (named gap).
 */
export function PositionsWithLivePL({
  positions = DEFAULT_POSITIONS,
  currency = "USD",
  label = "Positions",
}: PositionsWithLivePLProps) {
  const rows = positionRows(positions);
  let content: ReactNode;
  if (rows.length === 0) content = <p className="ds-surface__empty">No open positions.</p>;
  else
    content = (
      <>
        <table aria-label={label}>
          <thead>
            <tr>
              <th scope="col">Symbol</th>
              <th scope="col">Quantity</th>
              <th scope="col">Average cost</th>
              <th scope="col">Mark</th>
              <th scope="col">Market value</th>
              <th scope="col">Unrealized P&amp;L</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.symbol} data-symbol={r.symbol}>
                <td>{r.symbol}</td>
                <td>{r.qty.toString()}</td>
                <td>
                  {r.averageMinor === null ? "n/a" : formatMoney(money(r.averageMinor, currency))}
                </td>
                <td>{formatMoney(money(r.markMinor, currency))}</td>
                <td>{formatMoney(money(r.marketValueMinor, currency))}</td>
                <td>
                  {signedMoney(r.unrealizedMinor, currency)}{" "}
                  <span>
                    {r.unrealizedMinor > 0n ? "gain" : r.unrealizedMinor < 0n ? "loss" : "flat"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Total unrealized P&amp;L: {signedMoney(totalUnrealized(rows, currency).minor, currency)}
        </p>
      </>
    );
  return (
    <div
      data-positions-with-live-p-l-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="positions-with-live-p-l" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
