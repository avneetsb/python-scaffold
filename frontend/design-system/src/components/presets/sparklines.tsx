import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { trend } from "./prepare";

export type SparklinesProps = FramedChartProps;

/** Sparkline preset: a compact trend; the description names the first, last, and net change. */
export const Sparklines = createFramedChartPreset({
  type: "sparkline",
  component: "sparklines",
  label: "Sparklines",
  prepare: trend("Sparkline"),
});
