import { money } from "../../finance/money";
import { roundDiv } from "../../finance/pnl";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { signedMoneyText } from "./backtest-figures";

const CONTAINER_NAME = "parameter-sweep-heatmap";
const CONTAINER_CSS = [
  "[data-sweep-root] .ds-sweep-scroll { overflow-x: auto; }",
  "[data-sweep-root] table { border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-sweep-root] th, [data-sweep-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: center; font-size: var(--ds-text-xs); }",
  "[data-sweep-root] td { min-width: 5rem; min-height: 44px; border: 1px solid var(--ds-border); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-sweep-root] th, [data-sweep-root] td { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

/** One parameter combination of a sweep and the net P&L it produced, in minor units. */
export interface SweepCell {
  readonly x: string | number;
  readonly y: string | number;
  readonly netPnlMinor: number;
}

export interface ParameterSweepHeatmapProps {
  cells?: readonly SweepCell[];
  /** Name of the parameter on the columns, for example "fast". */
  xParameter?: string;
  /** Name of the parameter on the rows, for example "slow". */
  yParameter?: string;
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/** The median of a list of exact amounts, halves rounded away from zero. The list must not be empty. */
function medianMinor(values: readonly bigint[]): bigint {
  const sorted = [...values].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? 0n;
  const total = (sorted[mid - 1] ?? 0n) + (sorted[mid] ?? 0n);
  return total < 0n ? -roundDiv(-total, 2n) : roundDiv(total, 2n);
}

/** Every problem in the sweep: a parameter combination given twice would overwrite a result. */
function sweepProblems(cells: readonly SweepCell[]): string[] {
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const cell of cells) {
    const key = `${cell.x}\u0000${cell.y}`;
    if (seen.has(key)) problems.push(`combination ${cell.x} / ${cell.y} appears more than once`);
    seen.add(key);
  }
  return problems;
}

/**
 * ParameterSweepHeatmap: the net P&L of each parameter combination of a two-parameter sweep. Columns are the first
 * parameter, rows the second, and the strength of each color runs from zero (neutral) to the largest magnitude, so
 * a loss and a gain are told apart by hue and by the sign in the cell. The summary gives the worst, median and best
 * results together, because the best single value alone hides the shape of the sweep (research
 * fin-backtest-presentation.md). A combination with no result is blank, not zero.
 */
export function ParameterSweepHeatmap({
  cells = [],
  xParameter = "x",
  yParameter = "y",
  currency = "USD",
  loading = false,
  error,
}: ParameterSweepHeatmapProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const problems = sweepProblems(cells);
  const xs = [...new Set(cells.map((c) => String(c.x)))];
  const ys = [...new Set(cells.map((c) => String(c.y)))];
  const lookup = new Map(cells.map((c) => [`${c.x}\u0000${c.y}`, BigInt(c.netPnlMinor)]));
  const values = cells.map((c) => BigInt(c.netPnlMinor));
  const largest = values.reduce((a, v) => {
    const abs = v < 0n ? -v : v;
    return abs > a ? abs : a;
  }, 0n);
  const combinations = xs.length * ys.length;

  return (
    <div data-sweep-root="" style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Parameter sweep heatmap" aria-busy={loading}>
        {loading ? <p role="status">Loading sweep…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && cells.length === 0 ? <p>No parameter combinations to map.</p> : null}
        {!loading && !error && problems.length > 0 ? (
          <div role="alert">
            <p>The sweep repeats a combination, so its results are not shown.</p>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {!loading && !error && cells.length > 0 && problems.length === 0 ? (
          <>
            <p>{`${cells.length} of ${combinations} combinations have results. Worst ${signedMoneyText(minOf(values), currency)}, median ${signedMoneyText(medianMinor(values), currency)}, best ${signedMoneyText(maxOf(values), currency)}.`}</p>
            <div className="ds-sweep-scroll">
              <table>
                <caption>
                  {`Net P&L by ${xParameter} (columns) and ${yParameter} (rows). Each cell shows its sign and amount. Blank cells have no result.`}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{`${yParameter} / ${xParameter}`}</th>
                    {xs.map((x) => (
                      <th key={x} scope="col">
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ys.map((y) => (
                    <tr key={y}>
                      <th scope="row">{y}</th>
                      {xs.map((x) => {
                        const value = lookup.get(`${x}\u0000${y}`);
                        if (value === undefined) {
                          return <td key={x} data-state="empty" title="No result" />;
                        }
                        const abs = value < 0n ? -value : value;
                        const strength =
                          abs === 0n || largest === 0n
                            ? 0
                            : Math.round(20 + (80 * Number(abs)) / Number(largest));
                        const tone = value < 0n ? "danger" : "success";
                        const sign = value > 0n ? "+" : value < 0n ? "-" : "flat";
                        return (
                          <td
                            key={x}
                            data-state="filled"
                            data-sign={sign}
                            data-strength={strength}
                            title={`${xParameter} ${x}, ${yParameter} ${y}: net ${fmt(value)}`}
                            style={{
                              background: `color-mix(in srgb, var(--ds-color-${tone}-500) ${strength}%, var(--ds-surface))`,
                              color: "var(--ds-text)",
                            }}
                          >
                            {signedMoneyText(value, currency)}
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

function minOf(values: readonly bigint[]): bigint {
  return values.reduce((a, v) => (v < a ? v : a));
}

function maxOf(values: readonly bigint[]): bigint {
  return values.reduce((a, v) => (v > a ? v : a));
}
