/**
 * Axis ticks for the chart engine's SVG axes (research canvas.md). The step is
 * the smallest value of the form {1, 2, 5} x 10^k that is at least the raw
 * step, so labels land on round numbers. Pure numbers; no DOM. No runtime dependency.
 */

/** Smallest {1,2,5} x 10^k that is >= `raw` (raw > 0). Pure. */
export function niceStep(raw: number): number {
  if (!(raw > 0)) throw new Error("Raw step must be positive");
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) {
    const candidate = m * magnitude;
    if (candidate >= raw - 1e-12) return candidate;
  }
  return 10 * magnitude;
}

/** Round tick values between `min` and `max` for about `count` intervals. Pure. */
export function niceTicks(min: number, max: number, count: number): number[] {
  if (count < 1) throw new Error("Count must be at least 1");
  if (max < min) throw new Error("Max must not be below min");
  if (max === min) return [min];
  const step = niceStep((max - min) / count);
  const first = Math.ceil(min / step - 1e-12) * step;
  const ticks: number[] = [];
  for (let v = first; v <= max + 1e-12; v += step) {
    ticks.push(Number(v.toFixed(12)));
  }
  return ticks;
}
