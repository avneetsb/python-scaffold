export interface InvoiceLine {
  description: string;
  quantity: number;
  unitCents: number;
}

/** Totals in whole cents: each line is quantity times unit price, tax is rounded half up on the subtotal. */
export function invoiceTotals(lines: readonly InvoiceLine[], taxRate: number) {
  const subtotal = lines.reduce((sum, l) => {
    const q = Number.isFinite(l.quantity) && l.quantity > 0 ? Math.floor(l.quantity) : 0;
    const u = Number.isFinite(l.unitCents) && l.unitCents > 0 ? Math.round(l.unitCents) : 0;
    return sum + q * u;
  }, 0);
  const rate = Number.isFinite(taxRate) && taxRate > 0 ? taxRate : 0;
  const tax = Math.round(subtotal * rate);
  return { subtotal, tax, total: subtotal + tax };
}

/** Formats cents as dollars with two decimals. */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

export interface InvoicePreviewsProps {
  lines?: readonly InvoiceLine[];
  taxRate?: number;
  label?: string;
}

/** InvoicePreviews: the invoice as it will be sent; every total is computed from the lines, never typed in (ADR-0014). */
export function InvoicePreviews({
  lines = [
    { description: "Design sprint", quantity: 2, unitCents: 50000 },
    { description: "Hosting", quantity: 1, unitCents: 1999 },
  ],
  taxRate = 0.08,
  label = "Invoice preview",
}: InvoicePreviewsProps) {
  const t = invoiceTotals(lines, taxRate);
  return (
    <section aria-label={label}>
      <table>
        <tbody>
          {lines.map((l) => (
            <tr key={l.description}>
              <td>{l.description}</td>
              <td>{l.quantity}</td>
              <td>{formatCents(l.quantity * l.unitCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Subtotal {formatCents(t.subtotal)}</p>
      <p>Tax {formatCents(t.tax)}</p>
      <p>
        <strong>Total {formatCents(t.total)}</strong>
      </p>
    </section>
  );
}
