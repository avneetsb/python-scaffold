import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ReconciliationSplitViewsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Reconciliation split-views — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ReconciliationSplitViews({ items, ...props }: ReconciliationSplitViewsProps) {
  return (
    <DsSurface component="reconciliation-split-views" label="Reconciliation split-views" {...props}>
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
