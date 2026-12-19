import type { ReactNode } from "react";
import { money, multiplyBps } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitCents: number;
}

/** Whole quantity and whole-cent unit price; anything not positive and finite becomes 0 and is left out. */
function normalized(l: InvoiceLine): { quantity: number; unitCents: number } {
  const quantity = Number.isFinite(l.quantity) && l.quantity > 0 ? Math.floor(l.quantity) : 0;
  const unitCents = Number.isFinite(l.unitCents) && l.unitCents > 0 ? Math.round(l.unitCents) : 0;
  return { quantity, unitCents };
}

/**
 * Totals in whole cents: each line is quantity times unit price. The tax rate is a fraction (0.08 is 8%), converted to
 * basis points once, and the tax is rounded half away from zero in integer arithmetic.
 */
export function invoiceTotals(lines: readonly InvoiceLine[], taxRate: number) {
  const subtotal = lines.reduce((sum, l) => {
    const { quantity, unitCents } = normalized(l);
    return sum + quantity * unitCents;
  }, 0);
  const bps = Number.isFinite(taxRate) && taxRate > 0 ? Math.round(taxRate * 10000) : 0;
  const tax = Number(multiplyBps(money(subtotal, "USD"), bps).minor);
  return { subtotal, tax, total: subtotal + tax };
}

/** Formats cents as dollars with two decimals and grouping, through Intl. */
export function formatCents(cents: number): string {
  return formatMoney(money(Math.round(cents), "USD"));
}

const CONTAINER_NAME = "invoice-previews";
const CONTAINER_CSS = [
  "[data-invoice-previews-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-invoice-previews-root] th, [data-invoice-previews-root] td { padding-block: var(--ds-space-1); text-align: start; }",
  "[data-invoice-previews-root] td:not(:first-child) { text-align: end; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-invoice-previews-root] th, [data-invoice-previews-root] td { padding-block: var(--ds-space-2); }",
  ),
].join("\n");

export interface InvoicePreviewsProps {
  lines?: readonly InvoiceLine[];
  /** Tax as a fraction of the subtotal: 0.08 is 8%. */
  taxRate?: number;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * InvoicePreviews: the invoice as it will be sent; every total is computed from the lines, never typed in. A line that
 * cannot be billed is named as left out, not dropped silently (ADR-0014).
 */
export function InvoicePreviews({
  lines = [
    { description: "Design sprint", quantity: 2, unitCents: 50000 },
    { description: "Hosting", quantity: 1, unitCents: 1999 },
  ],
  taxRate = 0.08,
  label = "Invoice preview",
  loading = false,
  error,
}: InvoicePreviewsProps) {
  const billed = lines
    .map((l) => ({ description: l.description, ...normalized(l) }))
    .filter((l) => l.quantity > 0 && l.unitCents > 0);
  const omitted = lines.length - billed.length;
  const t = invoiceTotals(lines, taxRate);
  const omittedNote =
    omitted > 0 ? (
      <p role="alert">
        {omitted} {omitted === 1 ? "line is" : "lines are"} left out: quantity and unit price must
        be positive.
      </p>
    ) : null;
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (billed.length === 0)
    content = (
      <>
        {omittedNote}
        <p className="ds-surface__empty">No line items to invoice.</p>
      </>
    );
  else
    content = (
      <>
        {omittedNote}
        <table>
          <caption>Line items</caption>
          <thead>
            <tr>
              <th scope="col">Description</th>
              <th scope="col">Quantity</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {billed.map((l, i) => (
              <tr key={`${i}-${l.description}`}>
                <th scope="row">{l.description}</th>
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
      </>
    );
  return (
    <div
      data-invoice-previews-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="invoice-previews" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
