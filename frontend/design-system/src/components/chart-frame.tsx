import type { ReactNode } from "react";
import { containerRule } from "./kernels/responsive";
import { DsSurface, type DsSurfaceProps } from "./surface";

/**
 * Shared frame for the chart family. The frame is the container-query root of a chart, names its region,
 * and owns the loading, error and empty states, so a chart preset only supplies its data and its drawing.
 */

/** Loading and error inputs. Loading replaces the chart with a status; an error replaces it with an alert. */
export interface ChartStateProps {
  loading?: boolean;
  error?: string;
}

export interface ChartFrameProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  component: string;
  label: string;
  /** True when there is nothing to draw; the frame then states that instead of an empty plot. */
  empty: boolean;
  emptyMessage?: string;
  children?: ReactNode;
}

/**
 * Frame styles for one component. The root is an inline-size container named after the component, so the
 * body padding follows the container width (md and up), not the viewport. Chart text takes the muted text
 * token, and gridlines take the border token, so both flip with the theme instead of staying light-theme greys.
 */
export function chartFrameCss(containerName: string): string {
  return [
    "[data-chart-frame] .ds-surface__body { padding-inline: 8px; }",
    "[data-chart-frame] svg text { fill: var(--ds-text-muted); }",
    "[data-chart-frame] svg line { stroke: var(--ds-border); }",
    containerRule(
      containerName,
      "md",
      "[data-chart-frame] .ds-surface__body { padding-inline: 16px; }",
    ),
  ].join("\n");
}

/** The titled, named chart region with its state handling. Children are drawn only when there is data. */
export function ChartFrame({
  component,
  label,
  empty,
  emptyMessage = "No data to chart.",
  loading = false,
  error,
  children,
  ...surface
}: ChartFrameProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (empty) content = <p className="ds-surface__empty">{emptyMessage}</p>;
  else content = children;
  return (
    <div
      data-chart-frame=""
      style={{
        containerType: "inline-size",
        containerName: component,
        color: "var(--ds-text)",
      }}
    >
      <style>{chartFrameCss(component)}</style>
      <DsSurface component={component} label={label} aria-label={label} {...surface}>
        {content}
      </DsSurface>
    </div>
  );
}
