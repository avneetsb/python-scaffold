import { useState } from "react";

/** A panel size kept between its minimum and maximum; a non-finite size resolves to the minimum. */
export function clampSize(size: number, min: number, max: number): number {
  if (!Number.isFinite(size)) return min;
  return Math.min(max, Math.max(min, size));
}

export interface ResizablePanelsProps {
  initial?: number;
  min?: number;
  max?: number;
  onResize?: (size: number) => void;
  label?: string;
}

/** ResizablePanels: a panel the reader can widen or narrow within limits; the size is clamped and reported (ADR-0014). */
export function ResizablePanels({
  initial = 300,
  min = 150,
  max = 600,
  onResize,
  label = "Side panel",
}: ResizablePanelsProps) {
  const [size, setSize] = useState(clampSize(initial, min, max));

  function resize(next: number) {
    const clamped = clampSize(next, min, max);
    setSize(clamped);
    onResize?.(clamped);
  }

  return (
    <div aria-label={label} data-size={size} style={{ width: size }}>
      <button type="button" onClick={() => resize(size - 50)}>
        Narrower
      </button>
      <button type="button" onClick={() => resize(size + 50)}>
        Wider
      </button>
    </div>
  );
}
