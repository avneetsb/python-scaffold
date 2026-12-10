import { DsSurface, type DsSurfaceProps } from "../surface";

export interface TreeGridsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Tree grids — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function TreeGrids({ items, ...props }: TreeGridsProps) {
  return (
    <DsSurface component="tree-grids" label="Tree grids" {...props}>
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
