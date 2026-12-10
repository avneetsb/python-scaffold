import { DsSurface, type DsSurfaceProps } from "../surface";

export interface InvoicePreviewsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Invoice previews — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function InvoicePreviews({ items, ...props }: InvoicePreviewsProps) {
  return (
    <DsSurface component="invoice-previews" label="Invoice previews" {...props}>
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
