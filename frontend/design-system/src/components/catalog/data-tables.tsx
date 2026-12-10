import { DsSurface, type DsSurfaceProps } from "../surface";

export interface DataTablesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Data tables — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function DataTables({ items, ...props }: DataTablesProps) {
  return (
    <DsSurface component="data-tables" label="Data tables" {...props}>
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
