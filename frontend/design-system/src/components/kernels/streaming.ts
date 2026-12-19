/**
 * Streaming value kernel: flash on change without layout shift, and one-frame
 * coalescing of updates.
 *
 * Decisions (research streaming.md, WCAG 2.3.1): a live value flashes at most
 * 3 times per second per cell; reduced motion removes the tint but keeps the
 * arrow marker; the final state is correct without animation. Pure functions
 * and an injected scheduler, so the kernel is tested without a browser. No
 * runtime dependency.
 */

export type ChangeDirection = "up" | "down" | "none";

/** Direction of a change between two numeric values. Pure. */
export function changeDirection(previous: number | null, next: number): ChangeDirection {
  if (previous === null || previous === next) return "none";
  return next > previous ? "up" : "down";
}

export const MAX_FLASHES_PER_SECOND = 3;

/**
 * Whether a flash may fire now, given the times (ms) of flashes already fired
 * in the last second. Allows at most `MAX_FLASHES_PER_SECOND` in any 1000 ms
 * window. Pure.
 */
export function flashAllowed(recentFlashTimesMs: readonly number[], nowMs: number): boolean {
  const inWindow = recentFlashTimesMs.filter((t) => nowMs - t < 1000 && t <= nowMs);
  return inWindow.length < MAX_FLASHES_PER_SECOND;
}

/**
 * One-frame coalescer: many `push` calls before the next frame collapse into a
 * single flush carrying the latest value. The scheduler is injected (a
 * requestAnimationFrame wrapper in the browser, a stub in tests).
 */
export class FrameCoalescer<V> {
  private pending: { value: V } | null = null;
  private scheduled = false;

  constructor(
    private readonly schedule: (fn: () => void) => void,
    private readonly flush: (value: V) => void,
  ) {}

  push(value: V): void {
    this.pending = { value };
    if (this.scheduled) return;
    this.scheduled = true;
    this.schedule(() => {
      this.scheduled = false;
      const p = this.pending;
      this.pending = null;
      if (p) this.flush(p.value);
    });
  }
}
