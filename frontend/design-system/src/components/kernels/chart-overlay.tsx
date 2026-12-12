import type { PointerEvent, ReactNode } from "react";
import { invert, nearestIndex, type LinearScale } from "./chart-geometry";

/**
 * Pointer overlay for the chart engine: maps a pointer's x pixel to the nearest
 * data index through the inverse of the x scale, and reports it. The overlay is a
 * transparent layer above the series, so hit testing never repaints the series.
 * No runtime dependency.
 */

/** Index of the data point nearest a pixel x, for sorted data x values. Pure. */
export function hoverIndex(xs: readonly number[], pixelX: number, xScale: LinearScale): number {
  return nearestIndex(xs, invert(xScale, pixelX));
}

export interface ChartOverlayProps {
  xs: readonly number[];
  xScale: LinearScale;
  onHover: (index: number) => void;
  children?: ReactNode;
}

export function ChartOverlay({ xs, xScale, onHover, children }: ChartOverlayProps) {
  function handle(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    onHover(hoverIndex(xs, e.clientX - rect.left, xScale));
  }
  return (
    <div data-chart-overlay="" onPointerMove={handle} style={{ position: "absolute", inset: 0 }}>
      {children}
    </div>
  );
}
