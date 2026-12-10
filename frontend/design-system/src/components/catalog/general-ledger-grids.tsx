import { DsSurface, type DsSurfaceProps } from "../surface";

export interface GeneralLedgerGridsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * General ledger grids — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function GeneralLedgerGrids({ items, ...props }: GeneralLedgerGridsProps) {
  return (
    <DsSurface component="general-ledger-grids" label="General ledger grids" {...props}>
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
