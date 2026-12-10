import { DsSurface, type DsSurfaceProps } from "../surface";

export interface GroupedBarChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Grouped bar charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function GroupedBarCharts({ items, ...props }: GroupedBarChartsProps) {
  return (
    <DsSurface component="grouped-bar-charts" label="Grouped bar charts" {...props}>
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
