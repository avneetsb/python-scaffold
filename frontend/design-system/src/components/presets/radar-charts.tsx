import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { categorical } from "./prepare";

export type RadarChartsProps = FramedChartProps;

/** Radar preset: one axis per value; the description names the largest axis. */
export const RadarCharts = createFramedChartPreset({
  type: "radar",
  component: "radar-charts",
  label: "Radar charts",
  prepare: categorical("Radar chart"),
});
