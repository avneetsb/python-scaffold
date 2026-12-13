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

export interface LiveOHLCBarChartProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  /** Bars in time order, oldest first. The last bar is the one still forming when the feed is live. */
  bars?: readonly LiveBar[];
  /** Currency of the minor-unit prices. */
  currency?: string;
  title?: string;
}

/**
 * LiveOHLCBarChart: one bar per period, a vertical stroke from high to low, an open tick to the left and a close tick
 * to the right. Each bar's title gives its direction in words and its figures, so direction is not color alone. Bars that break the OHLC rules are
 * rejected and counted, not drawn. The description states the net move and the extremes with exact figures
 * (research live-ohlc-bar-chart.md).
 */
export function LiveOHLCBarChart({
  bars = [],
  currency = "USD",
  title = "Live OHLC bar chart",
  loading,
  error,
  ...surface
}: LiveOHLCBarChartProps) {
  const { valid, rejected } = validBars(bars);
  const axis = priceAxis(valid);
  return (
    <ChartFrame
      component="live-ohlc-bar-chart"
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
        shape="bar"
        description={describeBars("Live OHLC bar chart", valid, rejected, currency)}
      />
    </ChartFrame>
  );
}
