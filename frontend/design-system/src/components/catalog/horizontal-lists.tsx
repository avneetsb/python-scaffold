import { DsSurface, type DsSurfaceProps } from "../surface";

export interface HorizontalListsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Horizontal lists — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function HorizontalLists({ items, ...props }: HorizontalListsProps) {
  return (
    <DsSurface component="horizontal-lists" label="Horizontal lists" {...props}>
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
