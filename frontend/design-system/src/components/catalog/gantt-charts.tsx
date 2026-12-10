import { DsSurface, type DsSurfaceProps } from "../surface";

export interface GanttChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Gantt charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function GanttCharts({ items, ...props }: GanttChartsProps) {
  return (
    <DsSurface component="gantt-charts" label="Gantt charts" {...props}>
      {items ? (
        <ul className="ds-surface__list">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : undefined}
    </DsSurface>
  );
}
