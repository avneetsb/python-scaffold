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
}

/** CashFlowMatrices: inflow, outflow and net for each period in one grid; a negative net is shown with its sign (ADR-0014). */
export function CashFlowMatrices({
  periods = [
    { period: "Jan", inflowCents: 50000, outflowCents: 42000 },
    { period: "Feb", inflowCents: 30000, outflowCents: 36000 },
  ],
  label = "Cash flow",
}: CashFlowMatricesProps) {
  const rows = netFlows(periods);
  return (
    <table aria-label={label}>
      <tbody>
        {periods.map((p, i) => (
          <tr key={p.period} data-net={rows[i]?.net}>
            <td>{p.period}</td>
            <td>{p.inflowCents}</td>
            <td>{p.outflowCents}</td>
            <td>{rows[i]?.net}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
