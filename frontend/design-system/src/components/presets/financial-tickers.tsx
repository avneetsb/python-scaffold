import { quoteChange } from "./stock-quote-banners";

/** Direction word for a change sign: "up" for +, "down" for -, otherwise "flat". */
export function directionOf(sign: string): "up" | "down" | "flat" {
  if (sign === "+") return "up";
  if (sign === "-") return "down";
  return "flat";
}

export interface FinancialTickersProps {
  items?: ReadonlyArray<{ symbol: string; price: number; previousClose: number }>;
  label?: string;
}

/** FinancialTickers: a scrolling strip of quotes; each change is computed from price and previous close; no quotes says so (ADR-0014). */
export function FinancialTickers({
  items = [
    { symbol: "ACME", price: 102, previousClose: 100 },
    { symbol: "GLOBEX", price: 90, previousClose: 100 },
  ],
  label = "Market ticker",
}: FinancialTickersProps) {
  if (items.length === 0) return <p aria-label={label}>No quotes available.</p>;
  return (
    <ul aria-label={label}>
      {items.map((i) => {
        const q = quoteChange(i.price, i.previousClose);
        return (
          <li key={i.symbol} data-direction={directionOf(q.sign)}>
            {i.symbol} {i.price} ({q.sign}
            {Math.abs(q.percent)}%)
          </li>
        );
      })}
    </ul>
  );
}
