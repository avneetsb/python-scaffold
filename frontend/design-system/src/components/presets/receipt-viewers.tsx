import { DsSurface, type DsSurfaceProps } from "../surface";

/** One receipt line: what was bought and its amount in minor units (e.g. cents). */
export interface ReceiptLine {
  description: string;
  amountCents: number;
}

export interface ReceiptViewersProps extends Omit<DsSurfaceProps, "component" | "label"> {
  lines?: readonly ReceiptLine[];
  currency?: string;
  title?: string;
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

function formatCents(cents: number, currency: string): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${currency}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** Receipt viewer: the lines with amounts, and a total computed by the same contract the description uses. */
export function ReceiptViewers({
  lines = [],
  currency = "$",
  title,
  ...surface
}: ReceiptViewersProps) {
  const totals = receiptTotals(lines);
  const label = title ?? "Receipt viewers";
  if (totals.count === 0 || !totals.largest) {
    return (
      <DsSurface component="receipt-viewers" label={label} {...surface}>
        <p className="ds-surface__empty">No data to show.</p>
      </DsSurface>
    );
  }
  return (
    <DsSurface component="receipt-viewers" label={label} {...surface}>
      <section
        aria-label={`Receipt of ${totals.count} items, total ${formatCents(totals.subtotalCents, currency)}`}
      >
        <ul>
          {lines
            .filter((l) => Number.isInteger(l.amountCents) && l.description)
            .map((l, i) => (
              <li key={i}>
                {l.description} {formatCents(l.amountCents, currency)}
              </li>
            ))}
        </ul>
        <p>
          Total {formatCents(totals.subtotalCents, currency)}; largest item{" "}
          {totals.largest.description}
        </p>
      </section>
    </DsSurface>
  );
}
