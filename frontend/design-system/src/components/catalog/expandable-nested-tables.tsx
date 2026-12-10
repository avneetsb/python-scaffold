import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ExpandableNestedTablesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Expandable nested tables — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ExpandableNestedTables({ items, ...props }: ExpandableNestedTablesProps) {
  return (
    <DsSurface component="expandable-nested-tables" label="Expandable nested tables" {...props}>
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
