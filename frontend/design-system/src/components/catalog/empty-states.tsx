import { DsSurface, type DsSurfaceProps } from "../surface";

export interface EmptyStatesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Empty states — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function EmptyStates({ items, ...props }: EmptyStatesProps) {
  return (
    <DsSurface component="empty-states" label="Empty states" {...props}>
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
