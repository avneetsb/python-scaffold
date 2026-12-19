import { money } from "../../finance/money";
import { pnlSummary } from "../../finance/trade-analytics";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "expectancy-table";
const CONTAINER_CSS = [
  "[data-expectancy-root] table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }",
  "[data-expectancy-root] th, [data-expectancy-root] td { padding: var(--ds-space-1) var(--ds-space-2); border-bottom: 1px solid var(--ds-border); }",
  "[data-expectancy-root] th[scope='row'] { text-align: left; font-weight: var(--ds-weight-medium); }",
  "[data-expectancy-root] td { text-align: right; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-expectancy-root] th, [data-expectancy-root] td { font-size: var(--ds-text-md); }",
  ),
].join("\n");

const ratio = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export interface ExpectancyTableProps {
  /** Net P&L of each closed trade in minor units (integers). */
  netPnlMinor?: readonly number[];
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * ExpectancyTable: the components of expectancy per closed trade, win rate, average win and average loss, with
 * expectancy as their result. Expectancy is the average net P&L per trade, which equals the win rate times the average
 * win plus the loss rate times the average loss (research fin-analytics.md).
 */
export function ExpectancyTable({
  netPnlMinor = [10000, -5000, 20000, -30000],
  currency = "USD",
  loading = false,
  error,
}: ExpectancyTableProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const s = pnlSummary(netPnlMinor);
  const hasTrades = s.count > 0;
  const rows: { label: string; value: string }[] = [
    { label: "Closed trades", value: String(s.count) },
    { label: "Winners", value: String(s.winners) },
    { label: "Losers", value: String(s.losers) },
    {
      label: "Win rate",
      value: s.winRate === null ? "—" : formatBpsAsPercent(Math.round(s.winRate * 10000)),
    },
    {
      label: "Average win",
      value: s.averageWinMinor === null ? "No winning trades" : fmt(s.averageWinMinor),
    },
    {
      label: "Average loss",
      value: s.averageLossMinor === null ? "No losing trades" : fmt(s.averageLossMinor),
    },
    {
      label: "Win to loss ratio",
      value:
        s.averageWinMinor === null || s.averageLossMinor === null
          ? "—"
          : ratio.format(Number(s.averageWinMinor) / Math.abs(Number(s.averageLossMinor))),
    },
    {
      label: "Expectancy per trade",
      value: s.expectancyMinor === null ? "—" : fmt(s.expectancyMinor),
    },
  ];

  return (
    <div
      data-expectancy-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Expectancy" aria-busy={loading}>
        {loading ? <p role="status">Loading expectancy…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !hasTrades ? (
          <p>No closed trades to build an expectancy table.</p>
        ) : null}
        {!loading && !error && hasTrades ? (
          <>
            <table>
              <caption>Expectancy per closed trade</caption>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              {
                "Expectancy = win rate × average win + loss rate × average loss, where the average loss is a negative amount."
              }
            </p>
          </>
        ) : null}
      </section>
    </div>
  );
}
