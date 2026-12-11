import { Chart, type ChartProps } from "../kernels/charts";
import { DsSurface, type DsSurfaceProps } from "../surface";

export type ChartPanelsProps = Omit<DsSurfaceProps, "component" | "label"> &
  Pick<ChartProps, "type" | "data" | "series" | "description" | "title">;

/**
 * ChartPanels — design-system catalog component composing the Chart kernel.
 *
 * Unlike the uniform surface wrappers, the body renders real chart geometry
 * computed by the chart kernel from `data`/`series` inside the titled
 * DsSurface container; `title` doubles as the surface heading.
 */
export function ChartPanels({
  type,
  data,
  series,
  description,
  title,
  ...surface
}: ChartPanelsProps) {
  return (
    <DsSurface component="chart-panels" label={title ?? "Chart panel"} {...surface}>
      <Chart type={type} data={data} series={series} description={description} title={title} />
    </DsSurface>
  );
}
