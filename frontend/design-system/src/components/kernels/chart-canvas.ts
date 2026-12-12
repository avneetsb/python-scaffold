import { crisp, scale, type LinearScale } from "./chart-geometry";

/**
 * Canvas series body (chart engine, research canvas.md): draws one series as a
 * polyline through a 2D context. The context is an interface, so the drawing
 * logic is tested with a recording stub and runs in the browser with a real
 * CanvasRenderingContext2D. Pixel rounding uses `crisp`. No runtime dependency.
 */

/** The subset of CanvasRenderingContext2D the series body uses. */
export interface SeriesContext {
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
  strokeStyle: string;
  lineWidth: number;
}

export interface SeriesPoint {
  readonly x: number;
  readonly y: number;
}

/** Draw a polyline through `points`, mapped through the x and y scales. Returns the pixel count drawn. */
export function drawSeries(
  ctx: SeriesContext,
  points: readonly SeriesPoint[],
  xScale: LinearScale,
  yScale: LinearScale,
  color: string,
): number {
  if (points.length === 0) return 0;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  points.forEach((p, i) => {
    const px = crisp(scale(xScale, p.x));
    const py = crisp(scale(yScale, p.y));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  return points.length;
}
