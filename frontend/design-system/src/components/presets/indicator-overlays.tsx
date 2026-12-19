import type { CSSProperties } from "react";
import { bollinger, sma, ema, vwap, type Series } from "../../finance/indicators";
import { ChartFrame, type ChartStateProps } from "../chart-frame";
import {
  decimal,
  niceAxis,
  PriceBars,
  priceAxis,
  rejectedMessage,
  seriesPath,
  validBars,
  type LiveBar,
} from "../chart-plot";
import type { DsSurfaceProps } from "../surface";

/** The overlays the chart can draw. Each is a series computed from the bars by finance/indicators. */
const OVERLAY_NAMES = ["sma", "ema", "bollinger", "vwap"] as const;
export type OverlayName = (typeof OVERLAY_NAMES)[number];

const OVERLAY_STYLE: Readonly<Record<string, CSSProperties>> = {
  sma: { fill: "none", stroke: "var(--ds-color-brand-600)", strokeWidth: 1.5 },
  ema: {
    fill: "none",
    stroke: "var(--ds-color-info-600)",
    strokeWidth: 1.5,
    strokeDasharray: "6 3",
  },
  band: {
    fill: "none",
    stroke: "var(--ds-color-warning-600)",
    strokeWidth: 1,
    strokeDasharray: "2 3",
  },
  vwap: { fill: "none", stroke: "var(--ds-text)", strokeWidth: 1.5, strokeDasharray: "1 3" },
};

/** The last defined value of a series, or undefined when no value is defined. */
function latest(series: Series): number | undefined {
  for (let i = series.length - 1; i >= 0; i--) {
    const v = series[i];
    if (v !== null && v !== undefined) return v;
  }
  return undefined;
}

export interface IndicatorOverlaysProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  bars?: readonly LiveBar[];
  /** Which overlays to draw. Defaults to all four. */
  overlays?: readonly OverlayName[];
  smaPeriod?: number;
  emaPeriod?: number;
  bollingerPeriod?: number;
  currency?: string;
  title?: string;
}

/**
 * IndicatorOverlays: SMA and EMA lines, Bollinger bands and VWAP drawn over the candles. Each line has its own dash
 * pattern, so the lines differ by shape as well as color. The description gives the latest value of each overlay in
 * the currency, rounded to the minor unit (research indicator-overlays.md). Values before a full window are not drawn.
 */
export function IndicatorOverlays({
  bars = [],
  overlays = OVERLAY_NAMES,
  smaPeriod = 20,
  emaPeriod = 12,
  bollingerPeriod = 20,
  currency = "USD",
  title = "Indicator overlays (SMA, EMA, Bollinger, VWAP)",
  loading,
  error,
  ...surface
}: IndicatorOverlaysProps) {
  const { valid, rejected } = validBars(bars);
  const closes = valid.map((b) => b.close);
  const enabled = new Set<OverlayName>(overlays);
  const smaSeries = enabled.has("sma") ? sma(closes, smaPeriod) : undefined;
  const emaSeries = enabled.has("ema") ? ema(closes, emaPeriod) : undefined;
  const bands = enabled.has("bollinger") ? bollinger(closes, bollingerPeriod, 2) : undefined;
  const vwapSeries = enabled.has("vwap")
    ? vwap(
        valid.map((b) => (b.high + b.low + b.close) / 3),
        valid.map((b) => b.volume),
      )
    : undefined;

  const drawn: (number | null | undefined)[] = [
    ...valid.flatMap((b) => [b.high, b.low]),
    ...[smaSeries, emaSeries, bands?.upper, bands?.lower, vwapSeries].flatMap((s) => s ?? []),
  ];
  const finite = drawn.filter((v): v is number => v !== null && v !== undefined);
  const axis =
    valid.length > 0 ? niceAxis(Math.min(...finite), Math.max(...finite)) : priceAxis(valid);

  const parts: string[] = [];
  const show = (name: string, value: number | undefined) =>
    value === undefined
      ? `${name} not yet available`
      : `${name} ${decimal(Math.round(value), currency)}`;
  if (smaSeries) parts.push(show(`SMA(${smaPeriod})`, latest(smaSeries)));
  if (emaSeries) parts.push(show(`EMA(${emaPeriod})`, latest(emaSeries)));
  if (bands) {
    const u = latest(bands.upper);
    const m = latest(bands.middle);
    const l = latest(bands.lower);
    parts.push(
      u === undefined || m === undefined || l === undefined
        ? `Bollinger(${bollingerPeriod}, 2) not yet available`
        : `Bollinger(${bollingerPeriod}, 2) upper ${decimal(Math.round(u), currency)}, middle ${decimal(Math.round(m), currency)}, lower ${decimal(Math.round(l), currency)}`,
    );
  }
  if (vwapSeries) parts.push(show("VWAP", latest(vwapSeries)));
  const description = `Indicator overlays on ${valid.length} bars (${rejected} rejected): ${parts.join("; ")}.`;

  return (
    <ChartFrame
      component="indicator-overlays"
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
        description={description}
      >
        {smaSeries ? (
          <path d={seriesPath(smaSeries, valid.length, axis.y)} style={OVERLAY_STYLE.sma} />
        ) : null}
        {emaSeries ? (
          <path d={seriesPath(emaSeries, valid.length, axis.y)} style={OVERLAY_STYLE.ema} />
        ) : null}
        {bands ? (
          <>
            <path d={seriesPath(bands.upper, valid.length, axis.y)} style={OVERLAY_STYLE.band} />
            <path d={seriesPath(bands.middle, valid.length, axis.y)} style={OVERLAY_STYLE.band} />
            <path d={seriesPath(bands.lower, valid.length, axis.y)} style={OVERLAY_STYLE.band} />
          </>
        ) : null}
        {vwapSeries ? (
          <path d={seriesPath(vwapSeries, valid.length, axis.y)} style={OVERLAY_STYLE.vwap} />
        ) : null}
      </PriceBars>
    </ChartFrame>
  );
}
