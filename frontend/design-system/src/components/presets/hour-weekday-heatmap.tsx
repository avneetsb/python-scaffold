import { money } from "../../finance/money";
import { weekdayHourTotals, type HeatmapTrade } from "../../finance/trade-analytics";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "hour-weekday-heatmap";
const CONTAINER_CSS = [
  "[data-heatmap-root] .ds-heatmap-scroll { overflow-x: auto; }",
  "[data-heatmap-root] table { border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-heatmap-root] th, [data-heatmap-root] td { padding: var(--ds-space-1); text-align: center; font-size: var(--ds-text-xs); }",
  "[data-heatmap-root] td { min-width: 2rem; border: 1px solid var(--ds-border); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-heatmap-root] th, [data-heatmap-root] td { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

/** Rows are Monday to Sunday, as the research (fin-analytics.md) requires; values are weekday numbers (0 = Sunday). */
const ROW_ORDER: readonly { weekday: number; label: string }[] = [
  { weekday: 1, label: "Mon" },
  { weekday: 2, label: "Tue" },
  { weekday: 3, label: "Wed" },
  { weekday: 4, label: "Thu" },
  { weekday: 5, label: "Fri" },
  { weekday: 6, label: "Sat" },
  { weekday: 0, label: "Sun" },
];

export interface HourWeekdayHeatmapProps {
  trades?: readonly HeatmapTrade[];
  /** States the time zone of the hour axis; hours are ambiguous without it. */
  timeZone?: string;
  /** Cells with fewer trades than this are marked low sample. A design value, set by the caller. */
  lowSampleBelow?: number;
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * HourWeekdayHeatmap: net P&L by weekday (rows, Monday first) and hour (columns). The sign and the trade count are
 * written in each cell, so color is not the only cue. A cell with no trades is blank, not zero (research fin-analytics.md).
 */
export function HourWeekdayHeatmap({
  trades = [
    { weekday: 1, hour: 9, netPnlMinor: 12000 },
    { weekday: 1, hour: 9, netPnlMinor: 8000 },
    { weekday: 1, hour: 9, netPnlMinor: 5000 },
    { weekday: 3, hour: 14, netPnlMinor: -7000 },
    { weekday: 3, hour: 14, netPnlMinor: -4000 },
    { weekday: 5, hour: 10, netPnlMinor: -15000 },
  ],
  timeZone = "time zone not stated",
  lowSampleBelow = 5,
  currency = "USD",
  loading = false,
  error,
}: HourWeekdayHeatmapProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const grid = weekdayHourTotals(trades);
  const cells = grid.flat();
  const filled = cells.filter((c) => c.count > 0).length;
  const largest = cells.reduce((a, c) => {
    const abs = c.netMinor < 0n ? -c.netMinor : c.netMinor;
    return abs > a ? abs : a;
  }, 0n);
  const hours = Array.from({ length: 24 }, (_, h) => h);

  return (
    <div
      data-heatmap-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Hour by weekday performance" aria-busy={loading}>
        {loading ? <p role="status">Loading heatmap…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && trades.length === 0 ? <p>No closed trades to map.</p> : null}
        {!loading && !error && trades.length > 0 ? (
          <>
            <p>{`${trades.length} closed trades in ${filled} weekday and hour cells. Hours are in ${timeZone}.`}</p>
            <div className="ds-heatmap-scroll">
              <table>
                <caption>
                  {`Net P&L by weekday and hour, hours in ${timeZone}. Each cell shows the sign of its net P&L and its trade count. Blank cells have no trades. * marks fewer than ${lowSampleBelow} trades.`}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Day</th>
                    {hours.map((h) => (
                      <th key={h} scope="col">
                        {String(h).padStart(2, "0")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROW_ORDER.map((row) => (
                    <tr key={row.weekday}>
                      <th scope="row">{row.label}</th>
                      {hours.map((h) => {
                        const cell = grid[row.weekday]?.[h];
                        if (!cell || cell.count === 0) {
                          return <td key={h} data-state="empty" />;
                        }
                        const sign = cell.netMinor > 0n ? "+" : cell.netMinor < 0n ? "−" : "";
                        const abs = cell.netMinor < 0n ? -cell.netMinor : cell.netMinor;
                        const strength =
                          largest === 0n
                            ? 0
                            : Math.round(20 + (80 * Number(abs)) / Number(largest));
                        const low = cell.count < lowSampleBelow;
                        const tone = cell.netMinor < 0n ? "danger" : "success";
                        return (
                          <td
                            key={h}
                            data-state="filled"
                            data-sign={sign || "flat"}
                            data-strength={strength}
                            data-low-sample={low ? "" : undefined}
                            title={`${row.label} ${String(h).padStart(2, "0")}:00, ${cell.count} trades, net ${fmt(cell.netMinor)}`}
                            style={{
                              background: `color-mix(in srgb, var(--ds-color-${tone}-500) ${strength}%, var(--ds-surface))`,
                              color: "var(--ds-text)",
                            }}
                          >
                            {`${sign}${cell.count}${low ? "*" : ""}`}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
