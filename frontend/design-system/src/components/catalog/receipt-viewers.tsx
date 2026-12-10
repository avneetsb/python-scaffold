import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ReceiptViewersProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Receipt viewers — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ReceiptViewers({ items, ...props }: ReceiptViewersProps) {
  return (
    <DsSurface component="receipt-viewers" label="Receipt viewers" {...props}>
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
