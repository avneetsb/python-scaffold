import { DsSurface, type DsSurfaceProps } from "../surface";

export interface StockQuoteBannersProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Stock quote banners — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function StockQuoteBanners({ items, ...props }: StockQuoteBannersProps) {
  return (
    <DsSurface component="stock-quote-banners" label="Stock quote banners" {...props}>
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
