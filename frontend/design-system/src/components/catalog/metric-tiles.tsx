import { DsSurface, type DsSurfaceProps } from "../surface";

export interface MetricTilesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Metric tiles — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function MetricTiles({ items, ...props }: MetricTilesProps) {
  return (
    <DsSurface component="metric-tiles" label="Metric tiles" {...props}>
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
