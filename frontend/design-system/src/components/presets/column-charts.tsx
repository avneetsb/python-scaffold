import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { categorical } from "./prepare";

export type ColumnChartsProps = ChartPresetProps;

/** Column chart preset: one labelled column per value, described with the real figures. */
export const ColumnCharts = createChartPreset({
  type: "column",
  component: "column-charts",
  label: "Column charts",
  prepare: categorical("Column chart"),
});
