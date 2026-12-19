import { Chart, type ChartProps } from "../kernels/charts";
import { containerRule } from "../kernels/responsive";
import { DsSurface, type DsSurfaceProps } from "../surface";

const CONTAINER_NAME = "chart-panels";
const CONTAINER_CSS = [
  "[data-cp-root] .ds-surface__body { padding-inline: 8px; }",
  "[data-cp-root] svg text { fill: var(--ds-text-muted); }",
  "[data-cp-root] svg line { stroke: var(--ds-border); }",
  containerRule(CONTAINER_NAME, "md", "[data-cp-root] .ds-surface__body { padding-inline: 16px; }"),
].join("\n");

export type ChartPanelsProps = Omit<DsSurfaceProps, "component" | "label"> &
  Pick<ChartProps, "type" | "data" | "series" | "description" | "title">;

/**
 * ChartPanels — design-system catalog component composing the Chart kernel.
 *
 * Unlike the uniform surface wrappers, the body renders real chart geometry
 * computed by the chart kernel from `data`/`series` inside the titled
 * DsSurface container; `title` doubles as the surface heading. The root is an
 * inline-size container, so the body padding follows the container width (md
 * and up), not the viewport. Chart text and gridlines take the muted text and
 * border tokens so they flip with the theme.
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
    <div data-cp-root="" style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="chart-panels" label={title ?? "Chart panel"} {...surface}>
        <Chart type={type} data={data} series={series} description={description} title={title} />
      </DsSurface>
    </div>
  );
}
