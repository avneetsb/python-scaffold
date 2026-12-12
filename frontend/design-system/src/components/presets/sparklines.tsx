import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { trend } from "./prepare";

export type SparklinesProps = ChartPresetProps;

/** Sparkline preset: a compact trend; the description names the first, last, and net change. */
export const Sparklines = createChartPreset({
  type: "sparkline",
  component: "sparklines",
  label: "Sparklines",
  prepare: trend("Sparkline"),
});
