import { DsSurface, type DsSurfaceProps } from "../surface";

export interface MasonryGridsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Masonry grids — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function MasonryGrids({ items, ...props }: MasonryGridsProps) {
  return (
    <DsSurface component="masonry-grids" label="Masonry grids" {...props}>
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
