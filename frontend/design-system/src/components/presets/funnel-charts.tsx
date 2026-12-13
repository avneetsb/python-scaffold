import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { funnel } from "./prepare";

export type FunnelChartsProps = FramedChartProps;

/** Funnel preset: stages in order; the description gives each stage's conversion rates. */
export const FunnelCharts = createFramedChartPreset({
  type: "funnel",
  component: "funnel-charts",
  label: "Funnel charts",
  prepare: funnel,
});
