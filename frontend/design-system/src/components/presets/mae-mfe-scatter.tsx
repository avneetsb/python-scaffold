import { money } from "../../finance/money";
import { excursionAverages } from "../../finance/trade-analytics";
import { niceTicks } from "../kernels/chart-axis";
import { scale } from "../kernels/chart-geometry";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "mae-mfe-scatter";
const CONTAINER_CSS = [
  "[data-mae-mfe-root] svg { width: 100%; height: auto; font-size: var(--ds-text-xs); }",
  "[data-mae-mfe-root] th, [data-mae-mfe-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: right; }",
  containerRule(CONTAINER_NAME, "md", "[data-mae-mfe-root] svg { font-size: var(--ds-text-sm); }"),
].join("\n");

const WIDTH = 640;
const HEIGHT = 320;
const PAD = { left: 96, right: 16, top: 16, bottom: 40 };

const FILL = {
  Winner: "var(--ds-color-success-500)",
  Loser: "var(--ds-color-danger-500)",
  Flat: "var(--ds-text-muted)",
} as const;

export interface MAEMFEScatterTrade {
  /** Maximum adverse excursion in minor units, non-negative. */
  maeMinor: number;
  /** Maximum favorable excursion in minor units, non-negative. */
  mfeMinor: number;
  /** Net P&L of the closed trade in minor units. */
  netPnlMinor: number;
}

export interface MAEMFEScatterProps {
  trades?: readonly MAEMFEScatterTrade[];
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/**
 * MAEMFEScatter: each closed trade as one point, x = maximum adverse excursion, y = maximum favorable excursion.
 * Winners and losers differ by fill and by the outcome column, so color is not the only cue (WCAG 1.4.1).
 */
export function MAEMFEScatter({
  trades = [
    { maeMinor: 5000, mfeMinor: 20000, netPnlMinor: 15000 },
    { maeMinor: 10000, mfeMinor: 3000, netPnlMinor: -8000 },
    { maeMinor: 2000, mfeMinor: 9000, netPnlMinor: 6000 },
  ],
  currency = "USD",
  loading = false,
  error,
}: MAEMFEScatterProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const averages = excursionAverages(trades);
  const maxMae = Math.max(0, ...trades.map((t) => t.maeMinor));
  const maxMfe = Math.max(0, ...trades.map((t) => t.mfeMinor));

  const x = { domainMin: 0, domainMax: maxMae, rangeMin: PAD.left, rangeMax: WIDTH - PAD.right };
  const y = { domainMin: 0, domainMax: maxMfe, rangeMin: HEIGHT - PAD.bottom, rangeMax: PAD.top };
  const outcome = (net: number): keyof typeof FILL =>
    net > 0 ? "Winner" : net < 0 ? "Loser" : "Flat";

  return (
    <div
      data-mae-mfe-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="MAE and MFE" aria-busy={loading}>
        {loading ? <p role="status">Loading MAE and MFE…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && trades.length === 0 ? <p>No closed trades to plot.</p> : null}
        {!loading && !error && trades.length > 0 ? (
          <>
            <p>{`${averages.count} closed ${averages.count === 1 ? "trade" : "trades"}: ${averages.winners} ${averages.winners === 1 ? "winner" : "winners"} and ${averages.losers} ${averages.losers === 1 ? "loser" : "losers"}. Average MAE ${fmt(averages.averageMaeMinor ?? 0n)}, average MFE ${fmt(averages.averageMfeMinor ?? 0n)}.`}</p>
            <svg
              role="img"
              aria-label={`MAE against MFE for ${trades.length} closed trades. Each point is one trade.`}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            >
              {niceTicks(0, maxMfe, 4).map((t) => (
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
              {niceTicks(0, maxMae, 4).map((t) => (
                <text
                  key={`x${t}`}
                  x={scale(x, t)}
                  y={HEIGHT - PAD.bottom + 16}
                  textAnchor="middle"
                  style={{ fill: "var(--ds-text-muted)" }}
                >
                  {fmt(BigInt(Math.round(t)))}
                </text>
              ))}
              {trades.map((t, i) => (
                <circle
                  key={i}
                  cx={scale(x, t.maeMinor)}
                  cy={scale(y, t.mfeMinor)}
                  r={6}
                  data-outcome={outcome(t.netPnlMinor).toLowerCase()}
                  style={{ fill: FILL[outcome(t.netPnlMinor)] }}
                />
              ))}
            </svg>
            <table>
              <caption>Excursions of each closed trade</caption>
              <thead>
                <tr>
                  <th scope="col">Trade</th>
                  <th scope="col">MAE</th>
                  <th scope="col">MFE</th>
                  <th scope="col">Net P&amp;L</th>
                  <th scope="col">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t, i) => (
                  <tr key={i}>
                    <th scope="row">{i + 1}</th>
                    <td>{fmt(BigInt(t.maeMinor))}</td>
                    <td>{fmt(BigInt(t.mfeMinor))}</td>
                    <td>{fmt(BigInt(t.netPnlMinor))}</td>
                    <td>{outcome(t.netPnlMinor)}</td>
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
