import { money } from "../../finance/money";
import { pnlBuckets } from "../../finance/trade-analytics";
import { niceTicks } from "../kernels/chart-axis";
import { scale } from "../kernels/chart-geometry";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "pnl-histogram";
const CONTAINER_CSS = [
  "[data-pnl-histogram-root] svg { width: 100%; height: auto; font-size: var(--ds-text-xs); }",
  "[data-pnl-histogram-root] th, [data-pnl-histogram-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: right; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-pnl-histogram-root] svg { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

const WIDTH = 640;
const HEIGHT = 240;
const PAD = { left: 56, right: 16, top: 16, bottom: 40 };

export interface PnlHistogramProps {
  /** Net P&L of each closed trade in minor units (integers). */
  netPnlMinor?: readonly number[];
  /** Width of one bucket in minor units; the caller sets it (research fin-analytics.md gives no rule). */
  bucketWidthMinor?: number;
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * PnlHistogram: one bar per bucket of closed-trade P&L, with the count of trades in each bucket. Empty buckets stay
 * on the axis so the shape of the wins and the losing tail is not distorted (research fin-analytics.md).
 */
export function PnlHistogram({
  netPnlMinor = [10000, -5000, 20000, -30000, 12000],
  bucketWidthMinor = 10000,
  currency = "USD",
  loading = false,
  error,
}: PnlHistogramProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const hasTrades = netPnlMinor.length > 0;
  const buckets = pnlBuckets(netPnlMinor, bucketWidthMinor);
  const fullest = buckets.reduce((a, b) => (b.count > a ? b.count : a), 0);

  const x = {
    domainMin: 0,
    domainMax: buckets.length,
    rangeMin: PAD.left,
    rangeMax: WIDTH - PAD.right,
  };
  const y = { domainMin: 0, domainMax: fullest, rangeMin: HEIGHT - PAD.bottom, rangeMax: PAD.top };
  const slot = buckets.length > 0 ? (WIDTH - PAD.left - PAD.right) / buckets.length : 0;
  const labelEvery = Math.max(1, Math.ceil(buckets.length / 8));

  return (
    <div
      data-pnl-histogram-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="P&L histogram" aria-busy={loading}>
        {loading ? <p role="status">Loading P&amp;L histogram…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !hasTrades ? <p>No closed trades to bin.</p> : null}
        {!loading && !error && hasTrades ? (
          <>
            <p>{`${netPnlMinor.length} closed trades in ${buckets.length} buckets of ${fmt(BigInt(bucketWidthMinor))}; the fullest bucket holds ${fullest}.`}</p>
            <svg
              role="img"
              aria-label={`P&L histogram of ${netPnlMinor.length} closed trades in ${buckets.length} buckets. The fullest bucket holds ${fullest} trades.`}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            >
              {niceTicks(0, fullest, 4).map((t) => (
                <g key={`c${t}`}>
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
                    {t}
                  </text>
                </g>
              ))}
              {buckets.map((b, i) => {
                const top = scale(y, b.count);
                const barWidth = slot * 0.8;
                const left = scale(x, i) + (slot - barWidth) / 2;
                return (
                  <g key={String(b.startMinor)}>
                    <rect
                      x={left}
                      y={top}
                      width={barWidth}
                      height={Math.max(0, scale(y, 0) - top)}
                      data-count={b.count}
                      style={{ fill: "var(--ds-color-brand-500)" }}
                    />
                    {i % labelEvery === 0 ? (
                      <text
                        x={left + barWidth / 2}
                        y={HEIGHT - PAD.bottom + 14}
                        textAnchor="middle"
                        style={{ fill: "var(--ds-text-muted)" }}
                      >
                        {fmt(b.startMinor)}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
            <table>
              <caption>Closed trades per P&amp;L bucket</caption>
              <thead>
                <tr>
                  <th scope="col">From (inclusive)</th>
                  <th scope="col">To (exclusive)</th>
                  <th scope="col">Trades</th>
                </tr>
              </thead>
              <tbody>
                {buckets.map((b) => (
                  <tr key={String(b.startMinor)}>
                    <th scope="row">{fmt(b.startMinor)}</th>
                    <td>{fmt(b.endMinor)}</td>
                    <td>{b.count}</td>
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
