import { ChartFrame, type ChartStateProps } from "../chart-frame";
import type { DsSurfaceProps } from "../surface";

/** One bubble: a position (x, y), a size that sets the radius, and a label. */
export interface BubblePoint {
  label: string;
  x: number;
  y: number;
  size: number;
}

export interface BubbleChartsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  points?: readonly BubblePoint[];
  title?: string;
}

export interface BubbleSummary {
  count: number;
  largest: BubblePoint | null;
  /** Size-weighted centre of the bubbles. */
  centre: { x: number; y: number } | null;
}

/**
 * Pure bubble contract: the number of bubbles, the bubble with the largest size, and the size-weighted
 * centre. Non-finite or non-positive sizes are ignored, so they cannot distort the summary.
 */
export function bubbleSummary(points: readonly BubblePoint[]): BubbleSummary {
  const valid = points.filter(
    (p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.size) && p.size > 0,
  );
  if (valid.length === 0) return { count: 0, largest: null, centre: null };
  const total = valid.reduce((sum, p) => sum + p.size, 0);
  const largest = valid.reduce((best, p) => (p.size > best.size ? p : best));
  const centre = {
    x: valid.reduce((sum, p) => sum + p.x * p.size, 0) / total,
    y: valid.reduce((sum, p) => sum + p.y * p.size, 0) / total,
  };
  return { count: valid.length, largest, centre };
}

/**
 * Bubble chart: each bubble's radius is proportional to the square root of its size, so area tracks
 * size. The accessible description is computed from the same summary the drawing uses.
 */
export function BubbleCharts({
  points = [],
  title,
  loading,
  error,
  ...surface
}: BubbleChartsProps) {
  const summary = bubbleSummary(points);
  const width = 320;
  const height = 200;
  const pad = 20;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs, 0);
  const maxX = Math.max(...xs, 1);
  const minY = Math.min(...ys, 0);
  const maxY = Math.max(...ys, 1);
  const maxSize = Math.max(...points.map((p) => p.size), 1);
  const sx = (v: number) => pad + ((v - minX) / (maxX - minX || 1)) * (width - 2 * pad);
  const sy = (v: number) => height - pad - ((v - minY) / (maxY - minY || 1)) * (height - 2 * pad);
  const description = summary.largest
    ? `Bubble chart of ${summary.count} bubbles; largest is ${summary.largest.label} (size ${summary.largest.size}); centre at (${summary.centre?.x.toFixed(2)}, ${summary.centre?.y.toFixed(2)}).`
    : "Bubble chart with no data.";
  return (
    <ChartFrame
      component="bubble-charts"
      label={title ?? "Bubble charts"}
      empty={summary.count === 0}
      loading={loading}
      error={error}
      {...surface}
    >
      <svg
        role="img"
        aria-label={description}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      >
        {points
          .filter((p) => p.size > 0 && Number.isFinite(p.size))
          .map((p, i) => (
            <circle
              key={i}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={4 + 22 * Math.sqrt(p.size / maxSize)}
              fill="currentColor"
              opacity={0.45}
            >
              <title>{`${p.label}: size ${p.size}`}</title>
            </circle>
          ))}
      </svg>
    </ChartFrame>
  );
}
