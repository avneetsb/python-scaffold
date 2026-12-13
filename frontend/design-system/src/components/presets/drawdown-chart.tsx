import { money } from "../../finance/money";
import { deepestDrawdown, drawdownPath, drawdownPercentBps } from "../../finance/trade-analytics";
import { niceTicks } from "../kernels/chart-axis";
import { scale } from "../kernels/chart-geometry";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "drawdown-chart";
const CONTAINER_CSS = [
  "[data-drawdown-chart-root] svg { width: 100%; height: auto; font-size: var(--ds-text-xs); }",
  "[data-drawdown-chart-root] th, [data-drawdown-chart-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: right; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-drawdown-chart-root] svg { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

const WIDTH = 640;
const HEIGHT = 240;
const PAD = { left: 96, right: 16, top: 16, bottom: 32 };

export interface DrawdownChartProps {
  /** Net P&L of each closed trade in minor units (integers), in close order. */
  netPnlMinor?: readonly number[];
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * DrawdownChart: the fall from the running peak of realized equity, drawn downward (an underwater series). The
 * maximum drawdown is the deepest fall, in currency and as a percent of the peak it fell from (research fin-analytics.md).
 */
export function DrawdownChart({
  netPnlMinor = [10000, -5000, 20000, -30000, 15000],
  currency = "USD",
  loading = false,
  error,
}: DrawdownChartProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const points = drawdownPath(netPnlMinor);
  const hasTrades = netPnlMinor.length > 0;
  const deepest = deepestDrawdown(points);
  const maxFall = Number(deepest?.fallMinor ?? 0n);
  const bps = deepest ? drawdownPercentBps(deepest) : null;

  const x = {
    domainMin: 0,
    domainMax: netPnlMinor.length,
    rangeMin: PAD.left,
    rangeMax: WIDTH - PAD.right,
  };
  const depth = {
    domainMin: 0,
    domainMax: maxFall,
    rangeMin: PAD.top,
    rangeMax: HEIGHT - PAD.bottom,
  };
  const top = PAD.top;
  const outline = [
    `${scale(x, 0)},${top}`,
    ...points.map((p, i) => `${scale(x, i)},${scale(depth, Number(p.fallMinor))}`),
    `${scale(x, netPnlMinor.length)},${top}`,
  ].join(" ");

  return (
    <div
      data-drawdown-chart-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Drawdown" aria-busy={loading}>
        {loading ? <p role="status">Loading drawdown…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !hasTrades ? <p>No closed trades to chart.</p> : null}
        {!loading && !error && hasTrades && deepest ? (
          <>
            <p>
              {`Maximum drawdown ${fmt(deepest.fallMinor)}${
                bps === null
                  ? " (no running peak above zero, so no percentage)"
                  : `, ${formatBpsAsPercent(bps)} of the peak`
              }.`}
            </p>
            <svg
              role="img"
              aria-label={`Drawdown from the running peak over ${netPnlMinor.length} closed trades. Maximum ${fmt(deepest.fallMinor)}.`}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            >
              {niceTicks(0, maxFall, 4).map((t) => (
                <g key={`d${t}`}>
                  <line
                    x1={PAD.left}
                    x2={WIDTH - PAD.right}
                    y1={scale(depth, t)}
                    y2={scale(depth, t)}
                    style={{ stroke: "var(--ds-border)" }}
                  />
                  <text
                    x={PAD.left - 6}
                    y={scale(depth, t) + 4}
                    textAnchor="end"
                    style={{ fill: "var(--ds-text-muted)" }}
                  >
                    {fmt(BigInt(-Math.round(t)))}
                  </text>
                </g>
              ))}
              <polygon
                points={outline}
                style={{ fill: "var(--ds-color-danger-500)", fillOpacity: 0.35 }}
              />
            </svg>
            <table>
              <caption>Equity, running peak and drawdown after each closed trade</caption>
              <thead>
                <tr>
                  <th scope="col">Trade</th>
                  <th scope="col">Equity</th>
                  <th scope="col">Peak</th>
                  <th scope="col">Drawdown</th>
                </tr>
              </thead>
              <tbody>
                {points.slice(1).map((p, i) => (
                  <tr key={i}>
                    <th scope="row">{i + 1}</th>
                    <td>{fmt(p.equityMinor)}</td>
                    <td>{fmt(p.peakMinor)}</td>
                    <td>{fmt(-p.fallMinor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}
      </section>
    </div>
  );
}
