import { DsSurface, type DsSurfaceProps } from "../surface";

export interface StackedAreaChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Stacked area charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function StackedAreaCharts({ items, ...props }: StackedAreaChartsProps) {
  return (
    <DsSurface component="stacked-area-charts" label="Stacked area charts" {...props}>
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
