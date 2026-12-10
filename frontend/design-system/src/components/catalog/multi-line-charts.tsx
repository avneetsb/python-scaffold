import { DsSurface, type DsSurfaceProps } from "../surface";

export interface MultiLineChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Multi-line charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function MultiLineCharts({ items, ...props }: MultiLineChartsProps) {
  return (
    <DsSurface component="multi-line-charts" label="Multi-line charts" {...props}>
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
