import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { proportions } from "./prepare-charts";

export type TreemapsProps = ChartPresetProps;

/** Treemap preset: rectangles sized by absolute value; the description names the largest share. */
export const Treemaps = createChartPreset({
  type: "treemap",
  component: "treemaps",
  label: "Treemaps",
  prepare: proportions("Treemap"),
});
