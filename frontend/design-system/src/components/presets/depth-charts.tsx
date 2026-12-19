import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { depthCumulative } from "./prepare-charts";

export type DepthChartsProps = FramedChartProps;

/** Depth chart preset: levels accumulated in order; the description gives the final cumulative depth. */
export const DepthCharts = createFramedChartPreset({
  type: "depth",
  component: "depth-charts",
  label: "Depth charts",
  prepare: depthCumulative,
});
