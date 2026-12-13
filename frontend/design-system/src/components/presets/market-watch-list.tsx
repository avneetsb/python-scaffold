import { useId, useState, type ReactNode } from "react";
import { money } from "../../finance/money";
import { roundDiv } from "../../finance/pnl";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "market-watch-list";
const CONTAINER_CSS = [
  "[data-market-watch-list-root] ul { display: grid; gap: var(--ds-space-1); margin: 0; padding: 0; list-style: none; }",
  "[data-market-watch-list-root] li { display: grid; grid-template-columns: 1fr auto auto auto; gap: var(--ds-space-2); align-items: center; font-variant-numeric: tabular-nums; min-height: 44px; }",
  "[data-market-watch-list-root] input[type='search'] { min-height: 44px; min-width: 0; width: 100%; box-sizing: border-box; padding-inline: var(--ds-space-2); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-market-watch-list-root] li { gap: var(--ds-space-3); }",
  ),
].join("\n");

/** A watched symbol: last trade and previous close, both in minor units of the currency. */
export interface WatchedSymbol {
  readonly symbol: string;
  readonly lastMinor: number;
  readonly previousCloseMinor: number;
}

export interface WatchRow {
  readonly symbol: string;
  readonly lastMinor: bigint;
  /** Change from the previous close in minor units; the sign gives the direction. */
  readonly changeMinor: bigint;
  /** Change as basis points of the previous close, half away from zero; null when there is no previous close. */
  readonly changeBps: bigint | null;
}

/**
 * Watch rows with the change from the previous close, exact in minor units and basis points. A symbol with no
 * previous close has no percentage. The filter is a case-insensitive substring match on the symbol. Pure.
 */
export function watchRows(symbols: readonly WatchedSymbol[], filter: string): WatchRow[] {
  const wanted = filter.trim().toLowerCase();
  return symbols
    .filter((s) => wanted === "" || s.symbol.toLowerCase().includes(wanted))
    .map((s) => {
      const last = BigInt(s.lastMinor);
      const previous = BigInt(s.previousCloseMinor);
      const changeMinor = last - previous;
      let changeBps: bigint | null = null;
      if (previous > 0n) {
        const magnitude = roundDiv(
          (changeMinor < 0n ? -changeMinor : changeMinor) * 10000n,
          previous,
        );
        changeBps = changeMinor < 0n ? -magnitude : magnitude;
      }
      return { symbol: s.symbol, lastMinor: last, changeMinor, changeBps };
    });
}

function signedPercent(bps: bigint): string {
  const magnitude = formatBpsAsPercent(Number(bps < 0n ? -bps : bps));
  return `${bps > 0n ? "+" : bps < 0n ? "-" : ""}${magnitude}`;
}

function signedMoney(minor: bigint, currency: string): string {
  return `${minor > 0n ? "+" : minor < 0n ? "-" : ""}${formatMoney(money(minor < 0n ? -minor : minor, currency))}`;
}

const DEFAULT_SYMBOLS: readonly WatchedSymbol[] = [
  { symbol: "ACME", lastMinor: 10250, previousCloseMinor: 10000 },
  { symbol: "GLOBEX", lastMinor: 9000, previousCloseMinor: 10000 },
  { symbol: "INITECH", lastMinor: 4550, previousCloseMinor: 4550 },
];

export interface MarketWatchListProps {
  symbols?: readonly WatchedSymbol[];
  currency?: string;
  label?: string;
}

/**
 * MarketWatchList: the symbols a reader follows, each with its last price and change. The change is written as a
 * signed amount and a signed percentage with a direction word, so color is not the only cue. A search field narrows
 * the list by symbol, and the count of shown symbols is announced.
 */
export function MarketWatchList({
  symbols = DEFAULT_SYMBOLS,
  currency = "USD",
  label = "Market watch",
}: MarketWatchListProps) {
  const [filter, setFilter] = useState("");
  const filterId = useId();
  const rows = watchRows(symbols, filter);
  let content: ReactNode;
  if (symbols.length === 0)
    content = <p className="ds-surface__empty">No symbols on the watch list.</p>;
  else if (rows.length === 0)
    content = <p className="ds-surface__empty">No symbol matches “{filter.trim()}”.</p>;
  else
    content = (
      <ul aria-label={label}>
        {rows.map((r) => {
          const direction = r.changeMinor > 0n ? "up" : r.changeMinor < 0n ? "down" : "flat";
          return (
            <li key={r.symbol} data-symbol={r.symbol} data-direction={direction}>
              <span>{r.symbol}</span>
              <span>{formatMoney(money(r.lastMinor, currency))}</span>
              <span>{signedMoney(r.changeMinor, currency)}</span>
              <span>
                {r.changeBps === null
                  ? "no previous close"
                  : `${signedPercent(r.changeBps)} ${direction}`}
              </span>
            </li>
          );
        })}
      </ul>
    );
  return (
    <div
      data-market-watch-list-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="market-watch-list" label={label} aria-label={label}>
        <label htmlFor={filterId}>Filter symbols</label>
        <input
          id={filterId}
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <p role="status">
          Showing {rows.length} of {symbols.length} symbols.
        </p>
        {content}
      </DsSurface>
    </div>
  );
}
