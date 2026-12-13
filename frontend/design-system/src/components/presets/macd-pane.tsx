import { macd } from "../../finance/indicators";
import { ChartFrame, type ChartStateProps } from "../chart-frame";
import {
  barGeometry,
  decimal,
  glyphStyle,
  niceAxis,
  PlotSvg,
  rejectedMessage,
  seriesPath,
  validBars,
  ValueGrid,
  slotCenter,
  slotWidth,
  type LiveBar,
} from "../chart-plot";
import { scale } from "../kernels/chart-geometry";
import { changeDirection } from "../kernels/streaming";
import type { DsSurfaceProps } from "../surface";

export interface MACDPaneProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  bars?: readonly LiveBar[];
  fast?: number;
  slow?: number;
  signal?: number;
  currency?: string;
  title?: string;
}

/**
 * MACDPane: the MACD line and its signal line, with the histogram as columns about zero. A column above zero is a
 * rise and below zero a fall; the description gives the latest MACD, signal and histogram in currency and says
 * whether the MACD is above or below the signal (research macd-pane.md). MACD values are in minor units.
 */
export function MACDPane({
  bars = [],
  fast = 12,
  slow = 26,
  signal = 9,
  currency = "USD",
  title = "MACD pane",
  loading,
  error,
  ...surface
}: MACDPaneProps) {
  const { valid, rejected } = validBars(bars);
  const m = macd(
    valid.map((b) => b.close),
    fast,
    slow,
    signal,
  );
  let latestIndex = -1;
  m.histogram.forEach((h, i) => {
    if (h !== null && m.macd[i] !== null && m.signal[i] !== null) latestIndex = i;
  });
  const drawn = [...m.macd, ...m.signal, ...m.histogram].filter((v): v is number => v !== null);
  const axis = niceAxis(Math.min(0, ...drawn), Math.max(0, ...drawn));
  const macdLatest = m.macd[latestIndex];
  const signalLatest = m.signal[latestIndex];
  const histogramLatest = m.histogram[latestIndex];
  const description =
    macdLatest === null ||
    macdLatest === undefined ||
    signalLatest === null ||
    signalLatest === undefined ||
    histogramLatest === null ||
    histogramLatest === undefined
      ? `MACD(${fast}, ${slow}, ${signal}) needs ${slow + signal - 1} valid bars.`
      : `MACD(${fast}, ${slow}, ${signal}) of ${valid.length} bars (${rejected} rejected): latest MACD ${decimal(Math.round(macdLatest), currency)}, signal ${decimal(Math.round(signalLatest), currency)}, histogram ${decimal(Math.round(histogramLatest), currency)}, MACD ${histogramLatest > 0 ? "above" : histogramLatest < 0 ? "below" : "level with"} the signal line.`;
  const geometry = barGeometry(valid, axis.y);
  const width = slotWidth(valid.length) * 0.6;
  const zero = scale(axis.y, 0);
  return (
    <ChartFrame
      component="macd-pane"
      label={title}
      empty={latestIndex < 0}
      emptyMessage={`MACD(${fast}, ${slow}, ${signal}) needs ${slow + signal - 1} valid bars.`}
      loading={loading}
      error={error ?? rejectedMessage(valid, rejected)}
      {...surface}
    >
      <PlotSvg description={description}>
        <ValueGrid axis={axis} format={(v) => decimal(Math.round(v), currency)} />
        {m.histogram.map((h, i) => {
          const g = geometry[i];
          if (h === null || !g) return null;
          const top = scale(axis.y, h);
          const direction = changeDirection(0, h);
          return (
            <g key={i} data-bar-index={i} data-direction={direction} style={glyphStyle(direction)}>
              <rect
                x={slotCenter(i, valid.length) - width / 2}
                y={Math.min(top, zero)}
                width={width}
                height={Math.max(1, Math.abs(zero - top))}
              />
            </g>
          );
        })}
        <path
          d={seriesPath(m.macd, valid.length, axis.y)}
          style={{ fill: "none", stroke: "var(--ds-color-brand-600)", strokeWidth: 1.5 }}
        />
        <path
          d={seriesPath(m.signal, valid.length, axis.y)}
          style={{
            fill: "none",
            stroke: "var(--ds-color-warning-600)",
            strokeWidth: 1.5,
            strokeDasharray: "6 3",
          }}
        />
      </PlotSvg>
    </ChartFrame>
  );
}
