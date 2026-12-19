import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "cashflow";
const CONTAINER_CSS = [
  "[data-cash-flow-matrices-root] th, [data-cash-flow-matrices-root] td { padding: 8px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-cash-flow-matrices-root] th, [data-cash-flow-matrices-root] td { padding: 12px; }",
  ),
].join("\n");

export interface PeriodFlow {
  period: string;
  inflowCents: number;
  outflowCents: number;
}

/** Net flow per period: inflow minus outflow in whole cents. Non-finite amounts count as zero. */
export function netFlows(periods: readonly PeriodFlow[]): { period: string; net: number }[] {
  return periods.map((p) => {
    const i = Number.isFinite(p.inflowCents) ? Math.round(p.inflowCents) : 0;
    const o = Number.isFinite(p.outflowCents) ? Math.round(p.outflowCents) : 0;
    return { period: p.period, net: i - o };
  });
}

export interface CashFlowMatricesProps {
  periods?: readonly PeriodFlow[];
  label?: string;
  loading?: boolean;
  error?: string;
}

/** CashFlowMatrices: inflow, outflow and net for each period in one grid; a negative net is shown with its sign (ADR-0014). */
export function CashFlowMatrices({
  periods = [
    { period: "Jan", inflowCents: 50000, outflowCents: 42000 },
    { period: "Feb", inflowCents: 30000, outflowCents: 36000 },
  ],
  label = "Cash flow",
  loading = false,
  error,
}: CashFlowMatricesProps) {
  const rows = netFlows(periods);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading cash flow…</p>;
  else if (periods.length === 0) content = <p>No periods to show.</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">Inflow</th>
            <th scope="col">Outflow</th>
            <th scope="col">Net</th>
          </tr>
        </thead>
        <tbody>
          {periods.map((p, i) => (
            <tr key={p.period} data-net={rows[i]?.net}>
              <th scope="row">{p.period}</th>
              <td>{p.inflowCents}</td>
              <td>{p.outflowCents}</td>
              <td>{rows[i]?.net}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );

  return (
    <div
      data-cash-flow-matrices-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
