import { DsSurface, type DsSurfaceProps } from "../surface";

export interface PieChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Pie charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function PieCharts({ items, ...props }: PieChartsProps) {
  return (
    <DsSurface component="pie-charts" label="Pie charts" {...props}>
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
