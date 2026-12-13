import { money } from "../../finance/money";
import { drawdownPath } from "../../finance/trade-analytics";
import { niceTicks } from "../kernels/chart-axis";
import { scale } from "../kernels/chart-geometry";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "equity-curve";
const CONTAINER_CSS = [
  "[data-equity-curve-root] svg { width: 100%; height: auto; font-size: var(--ds-text-xs); }",
  "[data-equity-curve-root] th, [data-equity-curve-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: right; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-equity-curve-root] svg { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

const WIDTH = 640;
const HEIGHT = 240;
const PAD = { left: 96, right: 16, top: 16, bottom: 32 };

export interface EquityCurveProps {
  /** Net P&L of each closed trade in minor units (integers), in close order. */
  netPnlMinor?: readonly number[];
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * EquityCurve: realized equity after each closed trade, starting from zero. Open trades are excluded, so the curve
 * only moves on closes. The chart has a table alternative and a text summary (research fin-analytics.md).
 */
export function EquityCurve({
  netPnlMinor = [10000, -5000, 20000, -30000, 15000],
  currency = "USD",
  loading = false,
  error,
}: EquityCurveProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const path = drawdownPath(netPnlMinor).map((p) => p.equityMinor);
  const hasTrades = netPnlMinor.length > 0;
  const final = path[path.length - 1] ?? 0n;
  const peak = path.reduce((a, b) => (b > a ? b : a), 0n);

  const x = {
    domainMin: 0,
    domainMax: netPnlMinor.length,
    rangeMin: PAD.left,
    rangeMax: WIDTH - PAD.right,
  };
  const values = path.map(Number);
  const yMin = Math.min(0, ...values);
  const yMax = Math.max(0, ...values);
  const y = { domainMin: yMin, domainMax: yMax, rangeMin: HEIGHT - PAD.bottom, rangeMax: PAD.top };
  const points = path.map((v, i) => `${scale(x, i)},${scale(y, Number(v))}`).join(" ");

  return (
    <div
      data-equity-curve-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Equity curve" aria-busy={loading}>
        {loading ? <p role="status">Loading equity curve…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !hasTrades ? <p>No closed trades to chart.</p> : null}
        {!loading && !error && hasTrades ? (
          <>
            <p>{`Realized equity ${fmt(final)} after ${netPnlMinor.length} closed ${netPnlMinor.length === 1 ? "trade" : "trades"}. Peak ${fmt(peak)}.`}</p>
            <svg
              role="img"
              aria-label={`Equity curve of ${netPnlMinor.length} closed trades, ending at ${fmt(final)}. Realized P&L only.`}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            >
              {niceTicks(yMin, yMax, 4).map((t) => (
                <g key={`y${t}`}>
                  <line
                    x1={PAD.left}
                    x2={WIDTH - PAD.right}
                    y1={scale(y, t)}
                    y2={scale(y, t)}
                    style={{ stroke: "var(--ds-border)" }}
                  />
                  <text
                    x={PAD.left - 6}
                    y={scale(y, t) + 4}
                    textAnchor="end"
                    style={{ fill: "var(--ds-text-muted)" }}
                  >
                    {fmt(BigInt(Math.round(t)))}
                  </text>
                </g>
              ))}
              <polyline
                points={points}
                fill="none"
                style={{ stroke: "var(--ds-color-brand-600)" }}
                strokeWidth={2}
              />
            </svg>
            <table>
              <caption>Equity after each closed trade</caption>
              <thead>
                <tr>
                  <th scope="col">Trade</th>
                  <th scope="col">Net P&amp;L</th>
                  <th scope="col">Equity</th>
                </tr>
              </thead>
              <tbody>
                {netPnlMinor.map((pnl, i) => (
                  <tr key={i}>
                    <th scope="row">{i + 1}</th>
                    <td>{fmt(BigInt(pnl))}</td>
                    <td>{fmt(path[i + 1] ?? 0n)}</td>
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
