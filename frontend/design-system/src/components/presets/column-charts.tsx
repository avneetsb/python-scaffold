import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { categorical } from "./prepare";

export type ColumnChartsProps = FramedChartProps;

/** Column chart preset: one labelled column per value, described with the real figures. */
export const ColumnCharts = createFramedChartPreset({
  type: "column",
  component: "column-charts",
  label: "Column charts",
  prepare: categorical("Column chart"),
});
