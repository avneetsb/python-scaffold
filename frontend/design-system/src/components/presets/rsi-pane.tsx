import { rsi } from "../../finance/indicators";
import { ChartFrame, type ChartStateProps } from "../chart-frame";
import {
  fixed2,
  PLOT,
  PlotSvg,
  rejectedMessage,
  seriesPath,
  validBars,
  ValueGrid,
  type Axis,
  type LiveBar,
} from "../chart-plot";
import type { DsSurfaceProps } from "../surface";

/** The RSI axis is fixed at 0 to 100, with the 30 and 70 levels that Wilder marked. */
const RSI_AXIS: Axis = {
  ticks: [0, 30, 50, 70, 100],
  y: { domainMin: 0, domainMax: 100, rangeMin: PLOT.height - PLOT.bottom, rangeMax: PLOT.top },
};

/** Reading of an RSI value in words: at 70 and above, at 30 and below, or between. */
export function rsiZone(value: number): string {
  if (value >= 70) return "overbought (70 and above)";
  if (value <= 30) return "oversold (30 and below)";
  return "neutral (between 30 and 70)";
}

export interface RSIPaneProps extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  bars?: readonly LiveBar[];
  /** Lookback in bars. Wilder's default is 14. */
  period?: number;
  title?: string;
}

/**
 * RSIPane: the relative strength index of the closes on a fixed 0 to 100 scale with the 30 and 70 levels. The
 * description gives the latest value to two places and its zone in words (research rsi-pane.md). The first value
 * needs period + 1 bars.
 */
export function RSIPane({
  bars = [],
  period = 14,
  title = "RSI pane",
  loading,
  error,
  ...surface
}: RSIPaneProps) {
  const { valid, rejected } = validBars(bars);
  const values = rsi(
    valid.map((b) => b.close),
    period,
  );
  let latestIndex = -1;
  values.forEach((v, i) => {
    if (v !== null) latestIndex = i;
  });
  const latest = latestIndex >= 0 ? values[latestIndex] : undefined;
  const description =
    latest === null || latest === undefined
      ? `RSI(${period}) needs ${period + 1} valid bars.`
      : `RSI(${period}) of ${valid.length} bars (${rejected} rejected): latest ${fixed2(latest)} at ${valid[latestIndex]?.label ?? ""}, ${rsiZone(latest)}.`;
  return (
    <ChartFrame
      component="rsi-pane"
      label={title}
      empty={latest === undefined}
      emptyMessage={`RSI(${period}) needs ${period + 1} valid bars.`}
      loading={loading}
      error={error ?? rejectedMessage(valid, rejected)}
      {...surface}
    >
      <PlotSvg description={description}>
        <ValueGrid axis={RSI_AXIS} format={(v) => String(v)} />
        <path
          d={seriesPath(values, valid.length, RSI_AXIS.y)}
          style={{ fill: "none", stroke: "var(--ds-color-brand-600)", strokeWidth: 1.5 }}
        />
      </PlotSvg>
    </ChartFrame>
  );
}
