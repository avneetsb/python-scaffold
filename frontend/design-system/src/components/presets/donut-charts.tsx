import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { shares } from "./prepare";

export type DonutChartsProps = FramedChartProps;

/** Donut chart preset: slices of a whole; the description names the largest slice's share. */
export const DonutCharts = createFramedChartPreset({
  type: "donut",
  component: "donut-charts",
  label: "Donut charts",
  prepare: shares("Donut chart"),
});
