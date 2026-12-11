import { DsSurface, type DsSurfaceProps } from "../surface";

export interface DoubleEntryJournalTablesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Double-entry journal tables — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function DoubleEntryJournalTables({ items, ...props }: DoubleEntryJournalTablesProps) {
  return (
    <DsSurface
      component="double-entry-journal-tables"
      label="Double-entry journal tables"
      {...props}
    >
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
