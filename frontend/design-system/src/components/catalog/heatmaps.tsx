import { DsSurface, type DsSurfaceProps } from "../surface";

export interface HeatmapsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Heatmaps — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function Heatmaps({ items, ...props }: HeatmapsProps) {
  return (
    <DsSurface component="heatmaps" label="Heatmaps" {...props}>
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
