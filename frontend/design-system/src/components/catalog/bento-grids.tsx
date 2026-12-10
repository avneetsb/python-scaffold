import { DsSurface, type DsSurfaceProps } from "../surface";

export interface BentoGridsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Bento grids — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function BentoGrids({ items, ...props }: BentoGridsProps) {
  return (
    <DsSurface component="bento-grids" label="Bento grids" {...props}>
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
