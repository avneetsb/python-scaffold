import { useState } from "react";
import {
  NO_TRADE_FILTER,
  SAMPLE_TRADES,
  distinctTags,
  filterTrades,
  type Trade,
  type TradeFilter,
} from "../../finance/tradebook";
import { FormField } from "../kernels/form-field";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "trade-filter-bar";
const CONTAINER_CSS = [
  "[data-trade-filter-bar-root] form { display: grid; gap: var(--ds-space-3); }",
  "[data-trade-filter-bar-root] input, [data-trade-filter-bar-root] select { box-sizing: border-box; min-width: 0; width: 100%; min-height: 44px; padding-inline: var(--ds-space-2); font: inherit; color: var(--ds-text); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-trade-filter-bar-root] button { min-height: 44px; padding-inline: var(--ds-space-3); font: inherit; color: var(--ds-text); background: var(--ds-surface-muted); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-full); cursor: pointer; }",
  "[data-trade-filter-bar-root] ul { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); padding: 0; list-style: none; }",
  "[data-trade-filter-bar-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-trade-filter-bar-root] form { grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: var(--ds-space-3); align-items: end; }",
  ),
].join("\n");

const SIDE_LABEL: Readonly<Record<TradeFilter["side"], string>> = {
  any: "Any side",
  buy: "Buy",
  sell: "Sell",
};

const OUTCOME_LABEL: Readonly<Record<TradeFilter["outcome"], string>> = {
  any: "Any outcome",
  won: "Won",
  lost: "Lost",
  open: "Open",
};

export interface TradeFilterBarProps {
  trades?: readonly Trade[];
  label?: string;
  initialFilter?: TradeFilter;
  /** Called with the new filter and the trades it keeps, after every change. */
  onChange?: (filter: TradeFilter, matches: Trade[]) => void;
}

/**
 * TradeFilterBar: symbol, side, outcome and tag facets over the tradebook. Each active facet is a removable pill, and
 * the count of matching trades is announced. The same filter means the same thing on every surface that uses it
 * (research fin-tradebook.md). Facets are native controls with labels; the empty filter keeps every trade.
 */
export function TradeFilterBar({
  trades = SAMPLE_TRADES,
  label = "Trade filters",
  initialFilter = NO_TRADE_FILTER,
  onChange,
}: TradeFilterBarProps) {
  const [filter, setFilter] = useState<TradeFilter>(initialFilter);
  const matches = filterTrades(trades, filter);

  function update(next: TradeFilter) {
    setFilter(next);
    onChange?.(next, filterTrades(trades, next));
  }

  const pills: { key: string; text: string; clear: Partial<TradeFilter> }[] = [];
  if (filter.symbol.trim() !== "")
    pills.push({ key: "symbol", text: `Symbol: ${filter.symbol.trim()}`, clear: { symbol: "" } });
  if (filter.side !== "any")
    pills.push({ key: "side", text: `Side: ${SIDE_LABEL[filter.side]}`, clear: { side: "any" } });
  if (filter.outcome !== "any")
    pills.push({
      key: "outcome",
      text: `Outcome: ${OUTCOME_LABEL[filter.outcome]}`,
      clear: { outcome: "any" },
    });
  if (filter.tag !== "") pills.push({ key: "tag", text: `Tag: ${filter.tag}`, clear: { tag: "" } });

  let status: string;
  if (trades.length === 0) status = "No trades to filter.";
  else if (matches.length === 0) status = "No trades match these filters.";
  else status = `Showing ${matches.length} of ${trades.length} trades.`;

  const tags = distinctTags(trades);

  return (
    <div
      data-trade-filter-bar-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="trade-filter-bar" label={label} aria-label={label}>
        <form role="search" aria-label={label} onSubmit={(e) => e.preventDefault()}>
          <FormField label="Symbol">
            <input
              type="text"
              value={filter.symbol}
              onChange={(e) => update({ ...filter, symbol: e.target.value })}
            />
          </FormField>
          <FormField label="Side">
            <select
              value={filter.side}
              onChange={(e) => update({ ...filter, side: e.target.value as TradeFilter["side"] })}
            >
              {(Object.keys(SIDE_LABEL) as TradeFilter["side"][]).map((side) => (
                <option key={side} value={side}>
                  {SIDE_LABEL[side]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Outcome">
            <select
              value={filter.outcome}
              onChange={(e) =>
                update({ ...filter, outcome: e.target.value as TradeFilter["outcome"] })
              }
            >
              {(Object.keys(OUTCOME_LABEL) as TradeFilter["outcome"][]).map((outcome) => (
                <option key={outcome} value={outcome}>
                  {OUTCOME_LABEL[outcome]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Tag">
            <select value={filter.tag} onChange={(e) => update({ ...filter, tag: e.target.value })}>
              <option value="">Any tag</option>
              {tags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </FormField>
        </form>
        {pills.length > 0 ? (
          <ul aria-label="Active filters">
            {pills.map((pill) => (
              <li key={pill.key}>
                <button type="button" onClick={() => update({ ...filter, ...pill.clear })}>
                  Remove {pill.text}
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => update(NO_TRADE_FILTER)}>
                Clear all filters
              </button>
            </li>
          </ul>
        ) : null}
        <p role="status">{status}</p>
      </DsSurface>
    </div>
  );
}
