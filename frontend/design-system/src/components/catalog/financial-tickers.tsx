import { DsSurface, type DsSurfaceProps } from "../surface";

export interface FinancialTickersProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Financial tickers — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function FinancialTickers({ items, ...props }: FinancialTickersProps) {
  return (
    <DsSurface component="financial-tickers" label="Financial tickers" {...props}>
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
