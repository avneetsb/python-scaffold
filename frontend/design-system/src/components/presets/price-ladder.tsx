import type { ReactNode } from "react";
import { roundToTick } from "../../finance/instrument";
import { money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "price-ladder";
const CONTAINER_CSS = [
  "[data-price-ladder-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-price-ladder-root] th, [data-price-ladder-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: end; }",
  "[data-price-ladder-root] td:nth-child(3) { text-align: center; }",
  "[data-price-ladder-root] button { min-height: 44px; min-width: 44px; width: 100%; border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); font: inherit; font-variant-numeric: tabular-nums; }",
  "[data-price-ladder-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-price-ladder-root] th, [data-price-ladder-root] td { padding: var(--ds-space-2) var(--ds-space-3); }",
  ),
].join("\n");

/** One resting level as the feed reports it: price in minor units and size in whole lots. */
export interface LadderLevel {
  readonly priceMinor: number;
  readonly size: number;
}

/** One ladder row. Depth is cumulative from the inside of each side, in whole lots. */
export interface LadderRow {
  readonly priceMinor: bigint;
  readonly bidSize: bigint;
  readonly askSize: bigint;
  readonly bidDepth: bigint;
  readonly askDepth: bigint;
}

function sizesByPrice(levels: readonly LadderLevel[], tick: bigint): Map<bigint, bigint> {
  const out = new Map<bigint, bigint>();
  for (const level of levels) {
    const price = roundToTick(BigInt(level.priceMinor), tick);
    out.set(price, (out.get(price) ?? 0n) + BigInt(level.size));
  }
  return out;
}

/**
 * Ladder rows, highest price first. Each price is rounded to the tick grid and sizes at one tick are summed. Bid
 * depth at a price is the bid size at or above it (the book from the top down); ask depth is the ask size at or below
 * it (from the bottom up). All sums are exact bigint arithmetic. Pure.
 */
export function ladderRows(
  bids: readonly LadderLevel[],
  asks: readonly LadderLevel[],
  tickSizeMinor: number,
): LadderRow[] {
  const tick = BigInt(tickSizeMinor);
  const bidSizes = sizesByPrice(bids, tick);
  const askSizes = sizesByPrice(asks, tick);
  const prices = [...new Set([...bidSizes.keys(), ...askSizes.keys()])].sort((a, b) =>
    a < b ? 1 : a > b ? -1 : 0,
  );
  return prices.map((price) => {
    let bidDepth = 0n;
    for (const [p, size] of bidSizes) if (p >= price) bidDepth += size;
    let askDepth = 0n;
    for (const [p, size] of askSizes) if (p <= price) askDepth += size;
    return {
      priceMinor: price,
      bidSize: bidSizes.get(price) ?? 0n,
      askSize: askSizes.get(price) ?? 0n,
      bidDepth,
      askDepth,
    };
  });
}

const DEFAULT_BIDS: readonly LadderLevel[] = [
  { priceMinor: 10000, size: 5 },
  { priceMinor: 9975, size: 10 },
];
const DEFAULT_ASKS: readonly LadderLevel[] = [
  { priceMinor: 10025, size: 3 },
  { priceMinor: 10050, size: 4 },
];

export interface PriceLadderProps {
  bids?: readonly LadderLevel[];
  asks?: readonly LadderLevel[];
  /** Tick size in minor units; every row is shown on this grid. */
  tickSizeMinor?: number;
  currency?: string;
  label?: string;
  /** Receives the tick-aligned price of the chosen row. The ladder is locked: it never sends an order itself. */
  onSelectPrice?: (priceMinor: number) => void;
}

/**
 * PriceLadder (DOM): one row per tick, bids and asks on opposite sides with resting size and cumulative depth.
 * Choosing a price loads the order ticket at that price; nothing is sent from the ladder (research fin-live, locked
 * by default). Each price is a button of at least 44 by 44 pixels, so it works with the keyboard and by pointer.
 */
export function PriceLadder({
  bids = DEFAULT_BIDS,
  asks = DEFAULT_ASKS,
  tickSizeMinor = 25,
  currency = "USD",
  label = "Price ladder",
  onSelectPrice,
}: PriceLadderProps) {
  const rows = ladderRows(bids, asks, tickSizeMinor);
  let content: ReactNode;
  if (rows.length === 0) content = <p className="ds-surface__empty">No price levels.</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Bid depth</th>
            <th scope="col">Bid</th>
            <th scope="col">Price</th>
            <th scope="col">Ask</th>
            <th scope="col">Ask depth</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const price = formatMoney(money(row.priceMinor, currency));
            return (
              <tr key={row.priceMinor.toString()} data-price-minor={row.priceMinor.toString()}>
                <td>{row.bidSize > 0n ? row.bidDepth.toString() : ""}</td>
                <td>{row.bidSize > 0n ? row.bidSize.toString() : ""}</td>
                <td>
                  <button type="button" onClick={() => onSelectPrice?.(Number(row.priceMinor))}>
                    {price}
                  </button>
                </td>
                <td>{row.askSize > 0n ? row.askSize.toString() : ""}</td>
                <td>{row.askSize > 0n ? row.askDepth.toString() : ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  return (
    <div
      data-price-ladder-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="price-ladder" label={label} aria-label={label}>
        {content}
        <p className="ds-surface__empty">
          Locked: choosing a price loads the order ticket; nothing is sent.
        </p>
      </DsSurface>
    </div>
  );
}
