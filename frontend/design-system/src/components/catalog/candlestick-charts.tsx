import { DsSurface, type DsSurfaceProps } from "../surface";

export interface CandlestickChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Candlestick charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function CandlestickCharts({ items, ...props }: CandlestickChartsProps) {
  return (
    <DsSurface component="candlestick-charts" label="Candlestick charts" {...props}>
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
