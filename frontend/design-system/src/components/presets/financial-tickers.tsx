import type { ReactNode } from "react";
import { quoteMoney, quoteChange, directionOf } from "../../finance/quote";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export { directionOf } from "../../finance/quote";

const CONTAINER_NAME = "financial-tickers";
const CONTAINER_CSS = [
  "[data-financial-tickers-root] ul { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); margin: 0; padding: 0; list-style: none; }",
  "[data-financial-tickers-root] li { font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-financial-tickers-root] ul { gap: var(--ds-space-3); }",
  ),
].join("\n");

/** The arrow repeats the direction as a shape; the sign text carries it for assistive technology. */
const ARROW = { up: "▲", down: "▼", flat: "" } as const;

export interface FinancialTickersProps {
  items?: ReadonlyArray<{ symbol: string; price: number; previousClose: number }>;
  currency?: string;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * FinancialTickers: a row of quotes; each change is computed from price and previous close, and the sign is written
 * out, not shown by colour alone. No quotes says so (ADR-0014).
 */
export function FinancialTickers({
  items = [
    { symbol: "ACME", price: 102, previousClose: 100 },
    { symbol: "GLOBEX", price: 90, previousClose: 100 },
  ],
  currency = "USD",
  label = "Market ticker",
  loading = false,
  error,
}: FinancialTickersProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading quotes…</p>;
  else if (items.length === 0) content = <p className="ds-surface__empty">No quotes available.</p>;
  else
    content = (
      <ul>
        {items.map((i) => {
          const q = quoteChange(i.price, i.previousClose);
          const dir = directionOf(q.sign);
          return (
            <li key={i.symbol} data-direction={dir}>
              <span>{i.symbol}</span> <span>{formatMoney(quoteMoney(i.price, currency))}</span>{" "}
              <span aria-hidden="true">{ARROW[dir]}</span>{" "}
              <span>
                {i.previousClose > 0 ? `(${q.sign}${Math.abs(q.percent)}%)` : "(no previous close)"}
              </span>
            </li>
          );
        })}
      </ul>
    );
  return (
    <div
      data-financial-tickers-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="financial-tickers" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
