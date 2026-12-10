import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ColumnChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Column charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ColumnCharts({ items, ...props }: ColumnChartsProps) {
  return (
    <DsSurface component="column-charts" label="Column charts" {...props}>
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
