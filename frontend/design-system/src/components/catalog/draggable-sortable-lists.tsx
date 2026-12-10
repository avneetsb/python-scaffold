import { DsSurface, type DsSurfaceProps } from "../surface";

export interface DraggableSortableListsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Draggable/Sortable lists — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function DraggableSortableLists({ items, ...props }: DraggableSortableListsProps) {
  return (
    <DsSurface component="draggable-sortable-lists" label="Draggable/Sortable lists" {...props}>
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
