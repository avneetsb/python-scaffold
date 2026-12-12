import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { funnel } from "./prepare";

export type FunnelChartsProps = ChartPresetProps;

/** Funnel preset: stages in order; the description gives each stage's conversion rates. */
export const FunnelCharts = createChartPreset({
  type: "funnel",
  component: "funnel-charts",
  label: "Funnel charts",
  prepare: funnel,
});
