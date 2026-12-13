import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { proportions } from "./prepare-charts";

export type TreemapsProps = FramedChartProps;

/** Treemap preset: rectangles sized by absolute value; the description names the largest share. */
export const Treemaps = createFramedChartPreset({
  type: "treemap",
  component: "treemaps",
  label: "Treemaps",
  prepare: proportions("Treemap"),
});
