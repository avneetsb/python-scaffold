import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { shares } from "./prepare";

export type PieChartsProps = ChartPresetProps;

/** Pie chart preset: slices of a whole; the description names the largest slice's share. */
export const PieCharts = createChartPreset({
  type: "pie",
  component: "pie-charts",
  label: "Pie charts",
  prepare: shares("Pie chart"),
});
