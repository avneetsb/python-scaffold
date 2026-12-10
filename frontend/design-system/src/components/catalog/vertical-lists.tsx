import { DsSurface, type DsSurfaceProps } from "../surface";

export interface VerticalListsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Vertical lists — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function VerticalLists({ items, ...props }: VerticalListsProps) {
  return (
    <DsSurface component="vertical-lists" label="Vertical lists" {...props}>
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
