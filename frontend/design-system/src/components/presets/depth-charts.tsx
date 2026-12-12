import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { depthCumulative } from "./prepare-charts";

export type DepthChartsProps = ChartPresetProps;

/** Depth chart preset: levels accumulated in order; the description gives the final cumulative depth. */
export const DepthCharts = createChartPreset({
  type: "depth",
  component: "depth-charts",
  label: "Depth charts",
  prepare: depthCumulative,
});
