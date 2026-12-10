import { DsSurface, type DsSurfaceProps } from "../surface";

export interface StackedBarChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Stacked bar charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function StackedBarCharts({ items, ...props }: StackedBarChartsProps) {
  return (
    <DsSurface component="stacked-bar-charts" label="Stacked bar charts" {...props}>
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
