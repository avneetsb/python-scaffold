import { ChartFrame, type ChartStateProps } from "../chart-frame";
import {
  describeBars,
  PriceBars,
  priceAxis,
  rejectedMessage,
  validBars,
  type LiveBar,
} from "../chart-plot";
import type { DsSurfaceProps } from "../surface";

export interface LiveCandlestickChartProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  /** Bars in time order, oldest first. The last bar is the one still forming when the feed is live. */
  bars?: readonly LiveBar[];
  /** Currency of the minor-unit prices. */
  currency?: string;
  title?: string;
}

/**
 * LiveCandlestickChart: one candle per bar, a filled body for a fall and a hollow body for a rise, with a wick from
 * high to low. Each bar's title gives its direction in words. Bars that break the OHLC rules are rejected and counted, not drawn. The description states the net
 * move and the extremes with exact figures (research live-candlestick-chart.md).
 */
export function LiveCandlestickChart({
  bars = [],
  currency = "USD",
  title = "Live candlestick chart",
  loading,
  error,
  ...surface
}: LiveCandlestickChartProps) {
  const { valid, rejected } = validBars(bars);
  const axis = priceAxis(valid);
  return (
    <ChartFrame
      component="live-candlestick-chart"
      label={title}
      empty={valid.length === 0}
      loading={loading}
      error={error ?? rejectedMessage(valid, rejected)}
      {...surface}
    >
      <PriceBars
        bars={valid}
        axis={axis}
        currency={currency}
        shape="candle"
        description={describeBars("Live candlestick chart", valid, rejected, currency)}
      />
    </ChartFrame>
  );
}
