import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { shares } from "./prepare";

export type PieChartsProps = FramedChartProps;

/** Pie chart preset: slices of a whole; the description names the largest slice's share. */
export const PieCharts = createFramedChartPreset({
  type: "pie",
  component: "pie-charts",
  label: "Pie charts",
  prepare: shares("Pie chart"),
});
