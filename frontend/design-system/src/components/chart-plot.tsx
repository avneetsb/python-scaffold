import type { CSSProperties, ReactNode } from "react";
import { money, toDecimalString } from "../finance/money";
import { crisp, scale, type LinearScale } from "./kernels/chart-geometry";
import { niceTicks } from "./kernels/chart-axis";
import { formatMoney } from "./kernels/number-format";
import { changeDirection, type ChangeDirection } from "./kernels/streaming";

/**
 * Shared plot for the live charting family (research live-candlestick-chart.md). The pure functions turn bars into
 * pixel geometry and exact descriptions; the components draw the price grid and the bar glyphs as SVG. This file is
 * not a preset: presets/ holds one catalog component per module, and this module is imported by those presets.
 */

/** One bar of a live chart. Prices are integer minor units; volume is an integer count. */
export interface LiveBar {
  readonly label: string;
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
  readonly volume: number;
}

/** Plot box in SVG user units; the SVG scales to its container width. */
export const PLOT = { width: 640, height: 240, left: 56, right: 12, top: 12, bottom: 28 } as const;
const INNER_WIDTH = PLOT.width - PLOT.left - PLOT.right;

/** Style of the SVG root, so the plot takes its container's width and keeps its aspect ratio. */
export const PLOT_SVG_STYLE: CSSProperties = { width: "100%", height: "auto", display: "block" };

/** A bar is valid when its prices and volume are integers and high and low bound open and close. Pure. */
export function isValidBar(bar: LiveBar): boolean {
  const integers = [bar.open, bar.high, bar.low, bar.close, bar.volume].every((v) =>
    Number.isSafeInteger(v),
  );
  return (
    integers &&
    bar.volume >= 0 &&
    bar.low <= bar.high &&
    bar.low <= Math.min(bar.open, bar.close) &&
    bar.high >= Math.max(bar.open, bar.close)
  );
}

/** Keep the valid bars in order and count the rejected ones. Pure. */
export function validBars(bars: readonly LiveBar[]): { valid: LiveBar[]; rejected: number } {
  const valid = bars.filter(isValidBar);
  return { valid, rejected: bars.length - valid.length };
}

/** A vertical axis: tick values and the scale that places them. */
export interface Axis {
  readonly ticks: readonly number[];
  readonly y: LinearScale;
}

/**
 * Axis over [lo, hi] with about four round ticks inside the range. A flat range is widened by one unit so the scale
 * is defined. Pure.
 */
export function niceAxis(lo: number, hi: number): Axis {
  const high = lo === hi ? hi + 1 : hi;
  return {
    ticks: niceTicks(lo, high, 4),
    y: { domainMin: lo, domainMax: high, rangeMin: PLOT.height - PLOT.bottom, rangeMax: PLOT.top },
  };
}

/** Price axis over the lows and highs of `bars`. With no bars the frame shows its empty state, so a unit range is returned. */
export function priceAxis(bars: readonly LiveBar[]): Axis {
  if (bars.length === 0) return niceAxis(0, 1);
  return niceAxis(Math.min(...bars.map((b) => b.low)), Math.max(...bars.map((b) => b.high)));
}

/** Center x pixel of bar `index` among `count` bars. Pure. */
export function slotCenter(index: number, count: number): number {
  return PLOT.left + ((index + 0.5) * INNER_WIDTH) / count;
}

/** Width in pixels of one bar slot among `count` bars. Pure. */
export function slotWidth(count: number): number {
  return INNER_WIDTH / count;
}

/** Exact decimal of a minor-unit amount, with no locale. Used in descriptions. */
export function decimal(minor: number, currency: string): string {
  return toDecimalString(money(minor, currency));
}

/** Two decimal places for a unitless value such as RSI, never "-0.00". Pure. */
export function fixed2(value: number): string {
  return (Math.round(value * 100) / 100).toFixed(2);
}

/** Pixel geometry of one OHLC glyph. Direction is up, down or none. */
export interface BarGeometry {
  readonly x: number;
  readonly halfWidth: number;
  readonly highY: number;
  readonly lowY: number;
  readonly openY: number;
  readonly closeY: number;
  readonly direction: ChangeDirection;
}

/** Pixel geometry of each bar on the price scale `y`. Pure. */
export function barGeometry(bars: readonly LiveBar[], y: LinearScale): BarGeometry[] {
  const slot = slotWidth(bars.length);
  return bars.map((bar, i) => ({
    x: crisp(slotCenter(i, bars.length)),
    halfWidth: Math.max(1, slot * 0.3),
    highY: scale(y, bar.high),
    lowY: scale(y, bar.low),
    openY: scale(y, bar.open),
    closeY: scale(y, bar.close),
    direction: changeDirection(bar.open, bar.close),
  }));
}

/**
 * SVG path through the defined values of a series, one point per bar, with a move after each gap. Pure. Returns an
 * empty string when no value is defined.
 */
export function seriesPath(
  values: readonly (number | null | undefined)[],
  count: number,
  y: LinearScale,
): string {
  const parts: string[] = [];
  let pen = false;
  values.forEach((v, i) => {
    if (v === null || v === undefined) {
      pen = false;
      return;
    }
    const x = crisp(slotCenter(i, count));
    parts.push(`${pen ? "L" : "M"}${x} ${crisp(scale(y, v))}`);
    pen = true;
  });
  return parts.join(" ");
}

/** Describe bars in words with the exact figures: net move, highest high and lowest low, with their labels. Pure. */
export function describeBars(
  kind: string,
  valid: readonly LiveBar[],
  rejected: number,
  currency: string,
): string {
  const first = valid[0];
  const last = valid[valid.length - 1];
  if (!first || !last) return `${kind} with no valid bars.`;
  let high = first;
  let low = first;
  for (const bar of valid) {
    if (bar.high > high.high) high = bar;
    if (bar.low < low.low) low = bar;
  }
  const net = last.close - first.open;
  return `${kind} of ${valid.length} bars (${rejected} rejected): net move ${decimal(net, currency)} from first open to last close; highest high ${decimal(high.high, currency)} at ${high.label}; lowest low ${decimal(low.low, currency)} at ${low.label}.`;
}

/** Value axis tick labels and gridlines. The label is formatted by the caller. */
export function ValueGrid({ axis, format }: { axis: Axis; format: (value: number) => string }) {
  return (
    <g data-value-grid="">
      {axis.ticks.map((tick) => {
        const y = crisp(scale(axis.y, tick));
        return (
          <g key={tick}>
            <line x1={PLOT.left} x2={PLOT.width - PLOT.right} y1={y} y2={y} style={gridStyle} />
            <text x={PLOT.left - 6} y={y} textAnchor="end" dominantBaseline="middle">
              {format(tick)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Price tick labels in the currency, rounded to the minor unit. */
export function PriceGrid({ axis, currency }: { axis: Axis; currency: string }) {
  return <ValueGrid axis={axis} format={(v) => formatMoney(money(Math.round(v), currency))} />;
}

/** The first and last bar labels under the plot. */
export function TimeLabels({ bars }: { bars: readonly LiveBar[] }) {
  const first = bars[0];
  const last = bars[bars.length - 1];
  if (!first || !last) return null;
  return (
    <g data-time-labels="">
      <text x={slotCenter(0, bars.length)} y={PLOT.height - 6} textAnchor="start">
        {first.label}
      </text>
      <text x={slotCenter(bars.length - 1, bars.length)} y={PLOT.height - 6} textAnchor="end">
        {last.label}
      </text>
    </g>
  );
}

const gridStyle: CSSProperties = { stroke: "var(--ds-border)" };

/** Stroke and fill for one direction: an up bar is hollow and a down bar is solid, so the sign is not color alone. */
export function glyphStyle(direction: ChangeDirection): CSSProperties {
  if (direction === "up")
    return { stroke: "var(--ds-color-success-600)", fill: "var(--ds-surface)", strokeWidth: 1.5 };
  if (direction === "down")
    return {
      stroke: "var(--ds-color-danger-600)",
      fill: "var(--ds-color-danger-600)",
      strokeWidth: 1.5,
    };
  return { stroke: "var(--ds-text-muted)", fill: "var(--ds-text-muted)", strokeWidth: 1.5 };
}

/** The SVG root of a plot: a labeled image whose description carries the exact figures. */
export function PlotSvg({ description, children }: { description: string; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${PLOT.width} ${PLOT.height}`}
      role="img"
      aria-label={description}
      style={PLOT_SVG_STYLE}
    >
      {children}
    </svg>
  );
}

/**
 * Candlestick or OHLC glyphs for valid bars, with the price grid and time labels. `shape` picks the glyph: a body
 * between open and close, or a bar with an open tick to the left and a close tick to the right. `children` draws
 * anything else on the same plot (indicator overlays) in the same pixel space.
 */
export function PriceBars({
  bars,
  axis,
  currency,
  shape,
  description,
  children,
}: {
  bars: readonly LiveBar[];
  axis: Axis;
  currency: string;
  shape: "candle" | "bar";
  description: string;
  children?: ReactNode;
}) {
  const geometry = barGeometry(bars, axis.y);
  return (
    <PlotSvg description={description}>
      <PriceGrid axis={axis} currency={currency} />
      {geometry.map((g, i) => {
        const top = Math.min(g.openY, g.closeY);
        const bottom = Math.max(g.openY, g.closeY);
        const bar = bars[i];
        return (
          <g
            key={i}
            data-bar-index={i}
            data-direction={g.direction}
            style={glyphStyle(g.direction)}
          >
            {bar ? <title>{barTitle(bar, g.direction, currency)}</title> : null}
            <line x1={g.x} x2={g.x} y1={g.highY} y2={g.lowY} />
            {shape === "candle" ? (
              <rect
                x={g.x - g.halfWidth}
                y={top}
                width={g.halfWidth * 2}
                height={Math.max(1, bottom - top)}
              />
            ) : (
              <>
                <line x1={g.x - g.halfWidth} x2={g.x} y1={g.openY} y2={g.openY} />
                <line x1={g.x} x2={g.x + g.halfWidth} y1={g.closeY} y2={g.closeY} />
              </>
            )}
          </g>
        );
      })}
      {children}
      <TimeLabels bars={bars} />
    </PlotSvg>
  );
}

/** One bar in words with its exact figures, shown as the glyph's title, so the direction is not color alone. */
export function barTitle(bar: LiveBar, direction: ChangeDirection, currency: string): string {
  return `${bar.label}, ${directionWord(direction)}: open ${decimal(bar.open, currency)}, high ${decimal(bar.high, currency)}, low ${decimal(bar.low, currency)}, close ${decimal(bar.close, currency)}`;
}

/** Direction of a bar as words, for descriptions and readouts. */
export function directionWord(direction: ChangeDirection): string {
  if (direction === "up") return "up";
  if (direction === "down") return "down";
  return "unchanged";
}

/** Alert text when every bar was rejected; undefined when at least one bar is valid. */
export function rejectedMessage(valid: readonly LiveBar[], rejected: number): string | undefined {
  if (valid.length > 0 || rejected === 0) return undefined;
  return `All ${rejected} bars were rejected: prices and volume must be whole numbers, high must be at least open and close, and low at most open and close.`;
}

/**
 * Deterministic demo bars for stories and examples: a drifting close, a fixed wick, and a volume that varies. Not
 * market data; the same count always gives the same bars.
 */
export function sampleBars(count: number): LiveBar[] {
  const bars: LiveBar[] = [];
  let previous = 10000;
  for (let i = 0; i < count; i++) {
    const open = previous;
    const close = previous + ((i * 37) % 21) - 10;
    const high = Math.max(open, close) + 15 + (i % 4) * 5;
    const low = Math.min(open, close) - 15 - (i % 3) * 5;
    const minutes = 30 + i;
    const hour = 9 + Math.floor(minutes / 60);
    const label = `${String(hour).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    bars.push({ label, open, high, low, close, volume: 200 + ((i * 53) % 400) });
    previous = close;
  }
  return bars;
}
