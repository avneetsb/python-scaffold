import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { heatRange } from "./prepare-charts";

export type HeatmapsProps = ChartPresetProps;

/** Heatmap preset: cells coloured by value; the description names the lowest and highest cells. */
export const Heatmaps = createChartPreset({
  type: "heatmap",
  component: "heatmaps",
  label: "Heatmaps",
  prepare: heatRange,
});
