import type { ReactNode } from "react";
import { quoteChange, quoteMoney, directionOf } from "../../finance/quote";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "stock-quote-banners";
const CONTAINER_CSS = [
  "[data-stock-quote-banners-root] p { margin: 0; font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-stock-quote-banners-root] strong { font-size: var(--ds-text-lg); }",
  ),
].join("\n");

/** The arrow repeats the direction as a shape; the sign text carries it for assistive technology. */
const ARROW = { up: "▲", down: "▼", flat: "" } as const;

export interface StockQuoteBannersProps {
  symbol?: string;
  price?: number;
  previousClose?: number;
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * StockQuoteBanners: a ticker line for one symbol; the change is computed from the price, not typed in, and is written
 * as a signed amount and percentage (ADR-0014).
 */
export function StockQuoteBanners({
  symbol = "ACME",
  price = 102,
  previousClose = 100,
  currency = "USD",
  loading = false,
  error,
}: StockQuoteBannersProps) {
  const q = quoteChange(price, previousClose);
  const dir = directionOf(q.sign);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${symbol} quote…`}</p>;
  else
    content = (
      <>
        <p role="status" data-direction={dir}>
          <strong>{symbol}</strong> {formatMoney(quoteMoney(price, currency))}{" "}
          <span aria-hidden="true">{ARROW[dir]}</span> {q.sign}
          {formatMoney(quoteMoney(Math.abs(q.change), currency))} ({q.sign}
          {Math.abs(q.percent)}%)
        </p>
        <p>
          {previousClose > 0
            ? `Previous close ${formatMoney(quoteMoney(previousClose, currency))}`
            : "No previous close, so no change is shown."}
        </p>
      </>
    );
  return (
    <div
      data-stock-quote-banners-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface
        component="stock-quote-banners"
        label={`${symbol} quote`}
        aria-label={`${symbol} quote`}
      >
        {content}
      </DsSurface>
    </div>
  );
}
