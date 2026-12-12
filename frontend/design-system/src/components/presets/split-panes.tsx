import { useState } from "react";

/** The divider position as a percentage, kept between the two minimums so neither side can vanish. */
export function clampSplit(percent: number, minPercent: number): number {
  if (!Number.isFinite(percent)) return 50;
  return Math.min(100 - minPercent, Math.max(minPercent, percent));
}

export interface SplitPanesProps {
  initial?: number;
  minPercent?: number;
  onMove?: (percent: number) => void;
  label?: string;
}

/** SplitPanes: two panels side by side with a divider; the divider cannot push either side below its minimum (ADR-0014). */
export function SplitPanes({
  initial = 40,
  minPercent = 10,
  onMove,
  label = "Split view",
}: SplitPanesProps) {
  const [split, setSplit] = useState(clampSplit(initial, minPercent));

  function move(next: number) {
    const clamped = clampSplit(next, minPercent);
    setSplit(clamped);
    onMove?.(clamped);
  }

  return (
    <div aria-label={label} data-split={split}>
      <div style={{ width: `${split}%` }}>Left</div>
      <button type="button" aria-label="Move divider left" onClick={() => move(split - 5)}>
        ‹
      </button>
      <button type="button" aria-label="Move divider right" onClick={() => move(split + 5)}>
        ›
      </button>
      <div style={{ width: `${100 - split}%` }}>Right</div>
    </div>
  );
}
