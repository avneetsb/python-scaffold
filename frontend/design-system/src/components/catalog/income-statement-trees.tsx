import { DsSurface, type DsSurfaceProps } from "../surface";

export interface IncomeStatementTreesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Income statement trees — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function IncomeStatementTrees({ items, ...props }: IncomeStatementTreesProps) {
  return (
    <DsSurface component="income-statement-trees" label="Income statement trees" {...props}>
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
