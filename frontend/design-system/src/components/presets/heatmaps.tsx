import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { heatRange } from "./prepare-charts";

export type HeatmapsProps = FramedChartProps;

/** Heatmap preset: cells coloured by value; the description names the lowest and highest cells. */
export const Heatmaps = createFramedChartPreset({
  type: "heatmap",
  component: "heatmaps",
  label: "Heatmaps",
  prepare: heatRange,
});
