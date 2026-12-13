import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { Chart } from "../kernels/charts";
import type { DsSurfaceProps } from "../surface";
import { scatterPairs } from "./prepare-charts";

export interface ScatterPlotsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  /** Paired points: x and y for each observation. */
  pairs?: readonly { x: number; y: number }[];
  labels?: readonly string[];
  title?: string;
}

/** Scatter preset: x and y pairs; the description reports the range of each axis. */
export function ScatterPlots({
  pairs = [],
  labels = [],
  title,
  loading,
  error,
  ...surface
}: ScatterPlotsProps) {
  const prepared = scatterPairs(pairs, labels);
  return (
    <ChartFrame
      component="scatter-plots"
      label={title ?? "Scatter plots"}
      empty={prepared.data.length === 0}
      loading={loading}
      error={error}
      {...surface}
    >
      <Chart type="scatter" data={prepared.data} title={title} description={prepared.description} />
    </ChartFrame>
  );
}
