import { DsSurface, type DsSurfaceProps } from "../surface";

export interface CalendarHeatmapsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Calendar heatmaps — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function CalendarHeatmaps({ items, ...props }: CalendarHeatmapsProps) {
  return (
    <DsSurface component="calendar-heatmaps" label="Calendar heatmaps" {...props}>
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
