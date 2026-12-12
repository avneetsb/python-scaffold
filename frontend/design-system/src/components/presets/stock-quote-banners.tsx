/** Change from the previous close: the sign, the absolute change, and the change as a percentage to two places. */
export function quoteChange(
  price: number,
  previousClose: number,
): { change: number; percent: number; sign: "+" | "-" | "" } {
  if (!Number.isFinite(price) || !Number.isFinite(previousClose) || previousClose === 0) {
    return { change: 0, percent: 0, sign: "" };
  }
  const change = Math.round((price - previousClose) * 100) / 100;
  const percent = Math.round(((price - previousClose) / previousClose) * 10000) / 100;
  return { change, percent, sign: change > 0 ? "+" : change < 0 ? "-" : "" };
}

export interface StockQuoteBannersProps {
  symbol?: string;
  price?: number;
  previousClose?: number;
}

/** StockQuoteBanners: a ticker line for one symbol; the change is computed from the price, not typed in (ADR-0014). */
export function StockQuoteBanners({
  symbol = "ACME",
  price = 102,
  previousClose = 100,
}: StockQuoteBannersProps) {
  const q = quoteChange(price, previousClose);
  return (
    <div
      role="status"
      aria-label={`${symbol} quote`}
      data-direction={q.sign === "+" ? "up" : q.sign === "-" ? "down" : "flat"}
    >
      <strong>{symbol}</strong> {price} {q.sign}
      {Math.abs(q.change)} ({q.sign}
      {Math.abs(q.percent)}%)
    </div>
  );
}
