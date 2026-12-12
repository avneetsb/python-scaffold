import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { shares } from "./prepare";

export type DonutChartsProps = ChartPresetProps;

/** Donut chart preset: slices of a whole; the description names the largest slice's share. */
export const DonutCharts = createChartPreset({
  type: "donut",
  component: "donut-charts",
  label: "Donut charts",
  prepare: shares("Donut chart"),
});
