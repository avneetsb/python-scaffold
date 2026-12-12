import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { categorical } from "./prepare";

export type RadarChartsProps = ChartPresetProps;

/** Radar preset: one axis per value; the description names the largest axis. */
export const RadarCharts = createChartPreset({
  type: "radar",
  component: "radar-charts",
  label: "Radar charts",
  prepare: categorical("Radar chart"),
});
