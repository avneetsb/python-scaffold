import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ScatterPlotsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Scatter plots — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ScatterPlots({ items, ...props }: ScatterPlotsProps) {
  return (
    <DsSurface component="scatter-plots" label="Scatter plots" {...props}>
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
