import { useState, type ReactNode } from "react";
import { money } from "../../finance/money";
import { SAMPLE_TRADES, type Trade } from "../../finance/tradebook";
import { formatMoney } from "../kernels/number-format";
import { Overlay } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "trade-detail-drawer";
const CONTAINER_CSS = [
  "[data-trade-detail-drawer-root] button { min-height: 44px; padding-inline: var(--ds-space-4); font: inherit; font-weight: var(--ds-weight-semibold); color: var(--ds-color-neutral-0); background: var(--ds-color-brand-600); border: 0; border-radius: var(--ds-radius-md); cursor: pointer; }",
  "[data-trade-detail-drawer-root] button:disabled { cursor: not-allowed; opacity: 0.6; }",
  "[data-trade-detail-drawer-root] dialog { box-sizing: border-box; width: min(100%, 22rem); max-width: 100%; height: 100%; max-height: 100%; margin: 0 0 0 auto; padding: var(--ds-space-4); color: var(--ds-text); background: var(--ds-surface); border: 0; border-inline-start: 1px solid var(--ds-border-strong); }",
  "[data-trade-detail-drawer-root] dialog::backdrop { background: rgb(0 0 0 / 0.4); }",
  "[data-trade-detail-drawer-root] dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--ds-space-2) var(--ds-space-4); margin: 0; }",
  "[data-trade-detail-drawer-root] dt { color: var(--ds-text-muted); }",
  "[data-trade-detail-drawer-root] dd { margin: 0; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }",
  "[data-trade-detail-drawer-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-trade-detail-drawer-root] dialog { width: min(100%, 26rem); }",
  ),
].join("\n");

export interface TradeDetailDrawerProps {
  /** The trade to show. Null or undefined shows the empty state and disables the trigger. */
  trade?: Trade | null;
  currency?: string;
  label?: string;
}

/**
 * TradeDetailDrawer: one trade's fields in a side drawer, opened by a button. The drawer is the modal dialog kernel
 * (focus trap, Escape to close, focus back to the button). Fields are a description list; P&L is exact money and an
 * open trade reads "Open". Without a trade the drawer says so.
 */
export function TradeDetailDrawer({
  trade = SAMPLE_TRADES[0],
  currency = "USD",
  label = "Trade details",
}: TradeDetailDrawerProps) {
  const [open, setOpen] = useState(false);

  let body: ReactNode;
  if (!trade) body = <p className="ds-surface__empty">No trade selected.</p>;
  else
    body = (
      <dl>
        <dt>Trade ID</dt>
        <dd>{trade.id}</dd>
        <dt>Symbol</dt>
        <dd>{trade.symbol}</dd>
        <dt>Side</dt>
        <dd>{trade.side === "buy" ? "Buy" : "Sell"}</dd>
        <dt>Date</dt>
        <dd>{trade.date}</dd>
        <dt>Quantity</dt>
        <dd>{trade.qty.toString()} lots</dd>
        <dt>Price</dt>
        <dd>{formatMoney(money(trade.priceMinor, currency))}</dd>
        <dt>Fee</dt>
        <dd>{formatMoney(money(trade.feeMinor, currency))}</dd>
        <dt>P&amp;L</dt>
        <dd>{trade.pnlMinor === null ? "Open" : formatMoney(money(trade.pnlMinor, currency))}</dd>
        <dt>Tags</dt>
        <dd>{trade.tags.length === 0 ? "No tags" : trade.tags.join(", ")}</dd>
      </dl>
    );

  return (
    <div
      data-trade-detail-drawer-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="trade-detail-drawer" label={label} aria-label={label}>
        <button type="button" disabled={!trade} onClick={() => setOpen(true)}>
          {trade ? `View details for ${trade.id}` : "View details"}
        </button>
        <Overlay open={open} onClose={() => setOpen(false)} label={label}>
          <h4>{trade ? `Trade ${trade.id}` : "No trade"}</h4>
          {body}
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </Overlay>
      </DsSurface>
    </div>
  );
}
