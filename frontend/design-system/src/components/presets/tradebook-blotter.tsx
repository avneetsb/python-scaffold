import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { money } from "../../finance/money";
import { SAMPLE_TRADES, type Trade } from "../../finance/tradebook";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { VirtualGrid } from "../kernels/virtual-grid";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "tradebook-blotter";
/** Every row, and the header strip, is 44 px: the minimum touch target. */
const ROW_HEIGHT = 44;
const COLUMNS = ["Symbol", "Side", "Date", "Quantity", "Price", "P&L", "Tags"] as const;
const CONTAINER_CSS = [
  "[data-tradebook-blotter-root] [data-blotter-table] { min-width: 42rem; }",
  `[data-tradebook-blotter-root] [data-blotter-head], [data-tradebook-blotter-root] [role="row"] { display: grid; grid-template-columns: 2.75rem minmax(0, 1fr) 4rem 6.5rem 5rem 6rem 6rem minmax(0, 1.5fr); align-items: center; min-height: ${ROW_HEIGHT}px; border-bottom: 1px solid var(--ds-border); }`,
  "[data-tradebook-blotter-root] [data-blotter-head] { position: sticky; top: 0; z-index: 1; background: var(--ds-surface); font-weight: var(--ds-weight-semibold); }",
  "[data-tradebook-blotter-root] [role='gridcell'] { min-width: 0; padding-inline: var(--ds-space-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
  "[data-tradebook-blotter-root] [data-blotter-head] span { padding-inline: var(--ds-space-2); }",
  "[data-tradebook-blotter-root] label { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; }",
  "[data-tradebook-blotter-root] input[type='checkbox'] { width: 44px; height: 44px; margin: 0; }",
  "[data-tradebook-blotter-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-tradebook-blotter-root] [data-blotter-table] { min-width: 0; }",
  ),
].join("\n");

export interface TradebookBlotterProps {
  trades?: readonly Trade[];
  currency?: string;
  label?: string;
  /** Height in px of the scrolling body. Only the rows in view, plus overscan, are mounted. */
  viewportHeight?: number;
  /** Called with the selected trade ids whenever the selection changes. */
  onSelectionChange?: (ids: readonly string[]) => void;
}

/**
 * TradebookBlotter: a virtualized grid of trades, each row selectable with its own labeled checkbox. Only the rows in
 * view are mounted (the virtualized table kernel, scaffold-rx1.2.7). The header checkbox selects every trade passed
 * in, so a filter applied before the blotter decides the set. P&L is exact money; an open trade shows "Open".
 */
export function TradebookBlotter({
  trades = SAMPLE_TRADES,
  currency = "USD",
  label = "Tradebook blotter",
  viewportHeight = 264,
  onSelectionChange,
}: TradebookBlotterProps) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [scrollTop, setScrollTop] = useState(0);
  const headerBox = useRef<HTMLInputElement>(null);
  const selectedCount = trades.filter((t) => selected.has(t.id)).length;
  const allSelected = trades.length > 0 && selectedCount === trades.length;
  const someSelected = selectedCount > 0 && !allSelected;

  useEffect(() => {
    if (headerBox.current) headerBox.current.indeterminate = someSelected;
  }, [someSelected]);

  function setSelection(next: Set<string>) {
    setSelected(next);
    onSelectionChange?.(trades.filter((t) => next.has(t.id)).map((t) => t.id));
  }

  function toggle(id: string, on: boolean) {
    const next = new Set(selected);
    if (on) next.add(id);
    else next.delete(id);
    setSelection(next);
  }

  function toggleAll(event: ChangeEvent<HTMLInputElement>) {
    setSelection(event.target.checked ? new Set(trades.map((t) => t.id)) : new Set());
  }

  let content: ReactNode;
  if (trades.length === 0) content = <p className="ds-surface__empty">No trades.</p>;
  else
    content = (
      <div
        data-blotter-scroll=""
        style={{ height: viewportHeight, overflow: "auto" }}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        <div data-blotter-table="">
          <div data-blotter-head="" role="presentation">
            <label>
              <input
                ref={headerBox}
                type="checkbox"
                checked={allSelected}
                aria-label="Select all trades shown"
                onChange={toggleAll}
              />
            </label>
            {COLUMNS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <VirtualGrid
            label={label}
            rowCount={trades.length}
            colCount={COLUMNS.length + 1}
            rowHeight={ROW_HEIGHT}
            viewportHeight={viewportHeight}
            scrollTop={Math.max(0, scrollTop - ROW_HEIGHT)}
            renderCell={(row, col) => renderCell(trades[row], col, currency, selected, toggle)}
          />
        </div>
      </div>
    );

  return (
    <div
      data-tradebook-blotter-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="tradebook-blotter" label={label} aria-label={label}>
        <p role="status">
          {selectedCount} of {trades.length} trades selected.
        </p>
        {content}
      </DsSurface>
    </div>
  );
}

function renderCell(
  trade: Trade | undefined,
  col: number,
  currency: string,
  selected: ReadonlySet<string>,
  toggle: (id: string, on: boolean) => void,
): ReactNode {
  if (!trade) return null;
  if (col === 0)
    return (
      <label>
        <input
          type="checkbox"
          checked={selected.has(trade.id)}
          aria-label={`Select ${trade.id}`}
          onChange={(e) => toggle(trade.id, e.target.checked)}
        />
      </label>
    );
  switch (col) {
    case 1:
      return trade.symbol;
    case 2:
      return trade.side === "buy" ? "Buy" : "Sell";
    case 3:
      return trade.date;
    case 4:
      return trade.qty.toString();
    case 5:
      return formatMoney(money(trade.priceMinor, currency));
    case 6:
      return trade.pnlMinor === null ? "Open" : formatMoney(money(trade.pnlMinor, currency));
    case 7:
      return trade.tags.length === 0 ? "No tags" : trade.tags.join(", ");
    default:
      return null;
  }
}
