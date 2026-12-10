import { DsSurface, type DsSurfaceProps } from "../surface";

export interface CashFlowMatricesProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Cash flow matrices — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function CashFlowMatrices({ items, ...props }: CashFlowMatricesProps) {
  return (
    <DsSurface component="cash-flow-matrices" label="Cash flow matrices" {...props}>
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
