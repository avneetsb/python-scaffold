import { validateRun, type BacktestRun } from "../../finance/backtest";
import { money } from "../../finance/money";
import { niceTicks } from "../kernels/chart-axis";
import { scale } from "../kernels/chart-geometry";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { benchmarkAligned, isoDay, signedMoneyText } from "./backtest-figures";

const CONTAINER_NAME = "strategy-vs-benchmark-equity";
const CONTAINER_CSS = [
  "[data-benchmark-equity-root] svg { width: 100%; height: auto; font-size: var(--ds-text-xs); }",
  "[data-benchmark-equity-root] th, [data-benchmark-equity-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: right; }",
  "[data-benchmark-equity-root] .ds-benchmark-legend { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-benchmark-equity-root] svg { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

const WIDTH = 640;
const HEIGHT = 240;
const PAD = { left: 96, right: 16, top: 16, bottom: 32 };

export interface StrategyVsBenchmarkEquityProps {
  /** The run whose strategy equity and benchmark share one time base. */
  run?: BacktestRun;
  loading?: boolean;
  error?: string;
}

/**
 * StrategyVsBenchmarkEquity: the strategy and its benchmark on one time axis. The strategy is a solid line and the
 * benchmark a dashed line, so the two are told apart without color. Each point's difference is in the table below the
 * chart, exact in minor units. A benchmark on another time base is not drawn (research fin-backtest-presentation.md).
 */
export function StrategyVsBenchmarkEquity({
  run,
  loading = false,
  error,
}: StrategyVsBenchmarkEquityProps) {
  const problems = run ? validateRun(run) : [];
  const currency = run?.currency ?? "USD";
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));

  return (
    <div
      data-benchmark-equity-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Strategy vs benchmark equity" aria-busy={loading}>
        {loading ? <p role="status">Loading equity comparison…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !run ? <p>No backtest run to compare.</p> : null}
        {!loading && !error && run && problems.length > 0 ? (
          <div role="alert">
            <p>The run fails the result schema, so no comparison is drawn.</p>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {!loading && !error && run && problems.length === 0 && !benchmarkAligned(run) ? (
          <p role="alert">
            The benchmark is not on the strategy&apos;s time base, so no comparison is drawn.
          </p>
        ) : null}
        {!loading && !error && run && problems.length === 0 && benchmarkAligned(run) ? (
          <Comparison run={run} fmt={fmt} currency={currency} />
        ) : null}
      </section>
    </div>
  );
}

function Comparison({
  run,
  fmt,
  currency,
}: {
  run: BacktestRun;
  fmt: (minor: bigint) => string;
  currency: string;
}) {
  const strategy = run.equity;
  const benchmark = run.benchmark;
  const endStrategy = strategy[strategy.length - 1];
  const endBenchmark = benchmark[benchmark.length - 1];
  if (!endStrategy) return null;
  const hasBenchmark = endBenchmark !== undefined;
  const times = strategy.map((p) => p.timeMs);
  const x = {
    domainMin: Math.min(...times),
    domainMax: Math.max(...times),
    rangeMin: PAD.left,
    rangeMax: WIDTH - PAD.right,
  };
  const values = [...strategy, ...benchmark].map((p) => Number(p.equityMinor));
  const yMin = Math.min(...values);
  const yMax = Math.max(...values);
  const y = { domainMin: yMin, domainMax: yMax, rangeMin: HEIGHT - PAD.bottom, rangeMax: PAD.top };
  const line = (points: typeof strategy) =>
    points.map((p) => `${scale(x, p.timeMs)},${scale(y, Number(p.equityMinor))}`).join(" ");
  const summary = endBenchmark
    ? `Strategy ${fmt(endStrategy.equityMinor)}, benchmark ${fmt(endBenchmark.equityMinor)} on ${isoDay(endStrategy.timeMs)}. Strategy minus benchmark ${signedMoneyText(endStrategy.equityMinor - endBenchmark.equityMinor, currency)}.`
    : `Strategy ${fmt(endStrategy.equityMinor)} on ${isoDay(endStrategy.timeMs)}. No benchmark supplied.`;

  return (
    <>
      <p>{summary}</p>
      <svg
        role="img"
        aria-label={
          hasBenchmark
            ? `Strategy and benchmark equity over ${strategy.length} points. Strategy solid, benchmark dashed.`
            : `Strategy equity over ${strategy.length} points. No benchmark supplied.`
        }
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
        {hasBenchmark ? (
          <polyline
            points={line(benchmark)}
            fill="none"
            strokeDasharray="6 4"
            strokeWidth={2}
            style={{ stroke: "var(--ds-text-muted)" }}
          />
        ) : null}
        <polyline
          points={line(strategy)}
          fill="none"
          strokeWidth={2}
          style={{ stroke: "var(--ds-color-brand-600)" }}
        />
      </svg>
      <p className="ds-benchmark-legend">Solid line: strategy. Dashed line: benchmark.</p>
      <table>
        <caption>Equity by time, strategy against benchmark</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Strategy</th>
            <th scope="col">Benchmark</th>
            <th scope="col">Difference</th>
          </tr>
        </thead>
        <tbody>
          {strategy.map((point, i) => {
            const bench = benchmark[i];
            return (
              <tr key={point.timeMs}>
                <th scope="row">{isoDay(point.timeMs)}</th>
                <td>{fmt(point.equityMinor)}</td>
                <td>{bench ? fmt(bench.equityMinor) : "n/a"}</td>
                <td>
                  {bench ? signedMoneyText(point.equityMinor - bench.equityMinor, currency) : "n/a"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
