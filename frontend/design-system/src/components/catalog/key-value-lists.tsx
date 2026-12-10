import { DsSurface, type DsSurfaceProps } from "../surface";

export interface KeyValueListsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Key-value lists — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function KeyValueLists({ items, ...props }: KeyValueListsProps) {
  return (
    <DsSurface component="key-value-lists" label="Key-value lists" {...props}>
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
