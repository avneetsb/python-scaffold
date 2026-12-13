import type { ReactNode } from "react";
import { money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface, type DsSurfaceProps } from "../surface";

/** One receipt line: what was bought and its amount in minor units (e.g. cents). */
export interface ReceiptLine {
  description: string;
  amountCents: number;
}

export interface ReceiptViewersProps extends Omit<DsSurfaceProps, "component" | "label"> {
  lines?: readonly ReceiptLine[];
  /** ISO 4217 code, e.g. "USD". Amounts are minor units of this currency. */
  currency?: string;
  title?: string;
  loading?: boolean;
  error?: string;
}

export interface ReceiptTotals {
  count: number;
  subtotalCents: number;
  largest: ReceiptLine | null;
}

/**
 * Pure receipt contract: keeps lines with a finite amount, sums them in integer cents (so totals never
 * drift), and names the largest line.
 */
export function receiptTotals(lines: readonly ReceiptLine[]): ReceiptTotals {
  const valid = lines.filter((l) => Number.isInteger(l.amountCents) && l.description);
  if (valid.length === 0) return { count: 0, subtotalCents: 0, largest: null };
  const subtotalCents = valid.reduce((sum, l) => sum + l.amountCents, 0);
  const largest = valid.reduce((best, l) => (l.amountCents > best.amountCents ? l : best));
  return { count: valid.length, subtotalCents, largest };
}

const CONTAINER_NAME = "receipt-viewers";
const CONTAINER_CSS = [
  "[data-receipt-viewers-root] ul { display: grid; gap: var(--ds-space-2); margin: 0; padding: 0; list-style: none; }",
  "[data-receipt-viewers-root] li { font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-receipt-viewers-root] ul { gap: var(--ds-space-3); } [data-receipt-viewers-root] li { padding-block: var(--ds-space-1); }",
  ),
].join("\n");

/** Receipt viewer: the lines with amounts, and a total computed by the same contract the description uses. */
export function ReceiptViewers({
  lines = [],
  currency = "USD",
  title,
  loading = false,
  error,
  ...surface
}: ReceiptViewersProps) {
  const totals = receiptTotals(lines);
  const label = title ?? "Receipt viewers";
  const amount = (cents: number) => formatMoney(money(cents, currency));
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (totals.count === 0 || !totals.largest)
    content = <p className="ds-surface__empty">No data to show.</p>;
  else
    content = (
      <section
        aria-label={`Receipt of ${totals.count} items, total ${amount(totals.subtotalCents)}`}
      >
        <ul>
          {lines
            .filter((l) => Number.isInteger(l.amountCents) && l.description)
            .map((l, i) => (
              <li key={i}>
                {l.description} {amount(l.amountCents)}
              </li>
            ))}
        </ul>
        <p>
          Total {amount(totals.subtotalCents)}; largest item {totals.largest.description}
        </p>
      </section>
    );
  return (
    <div
      data-receipt-viewers-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="receipt-viewers" label={label} aria-label={label} {...surface}>
        {content}
      </DsSurface>
    </div>
  );
}
