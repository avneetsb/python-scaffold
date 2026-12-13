import { summarize } from "../kernels/chart-contracts";
import { ChartFrame, type ChartStateProps } from "../chart-frame";
import {
  barGeometry,
  directionWord,
  glyphStyle,
  niceAxis,
  PLOT,
  PlotSvg,
  rejectedMessage,
  slotWidth,
  slotCenter,
  ValueGrid,
  validBars,
  type LiveBar,
} from "../chart-plot";
import { scale } from "../kernels/chart-geometry";
import type { DsSurfaceProps } from "../surface";

export interface VolumePaneProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  bars?: readonly LiveBar[];
  title?: string;
}

/**
 * VolumePane: one column per bar, its height the bar's volume, colored and shaped by the bar's direction so the rise
 * and fall are not color alone. The description gives the total, the largest volume and its bar (research
 * volume-pane.md). Volume is a count, so every figure is an exact integer sum.
 */
export function VolumePane({
  bars = [],
  title = "Volume pane",
  loading,
  error,
  ...surface
}: VolumePaneProps) {
  const { valid, rejected } = validBars(bars);
  const volumes = valid.map((b) => b.volume);
  const axis = niceAxis(0, Math.max(0, ...volumes));
  const s = summarize(volumes);
  const largest = valid[s.maxIndex];
  const description = largest
    ? `Volume of ${valid.length} bars (${rejected} rejected): total ${s.total}, largest ${s.max} at ${largest.label}.`
    : `Volume with no valid bars.`;
  const geometry = barGeometry(valid, axis.y);
  const width = slotWidth(valid.length) * 0.6;
  const baseline = scale(axis.y, 0);
  return (
    <ChartFrame
      component="volume-pane"
      label={title}
      empty={valid.length === 0}
      loading={loading}
      error={error ?? rejectedMessage(valid, rejected)}
      {...surface}
    >
      <PlotSvg description={description}>
        <ValueGrid axis={axis} format={(v) => String(Math.round(v))} />
        {valid.map((bar, i) => {
          const g = geometry[i];
          if (!g) return null;
          const top = scale(axis.y, bar.volume);
          return (
            <g
              key={i}
              data-bar-index={i}
              data-direction={g.direction}
              style={glyphStyle(g.direction)}
            >
              <title>{`${bar.label}, ${directionWord(g.direction)}: volume ${bar.volume}`}</title>
              <rect
                x={slotCenter(i, valid.length) - width / 2}
                y={Math.min(top, baseline)}
                width={width}
                height={Math.max(1, Math.abs(baseline - top))}
              />
            </g>
          );
        })}
        <text x={PLOT.width - PLOT.right} y={PLOT.height - 6} textAnchor="end">
          {valid[valid.length - 1]?.label ?? ""}
        </text>
      </PlotSvg>
    </ChartFrame>
  );
}
