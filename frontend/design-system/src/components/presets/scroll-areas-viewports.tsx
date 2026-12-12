import { useState, type UIEvent } from "react";

/** Scroll progress as a whole percentage, clamped to 0 to 100; empty content is 0. */
export function scrollPercent(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): number {
  const range = scrollHeight - clientHeight;
  if (!Number.isFinite(range) || range <= 0 || !Number.isFinite(scrollTop)) return 0;
  return Math.min(100, Math.max(0, Math.round((scrollTop / range) * 100)));
}

export interface ScrollAreasViewportsProps {
  height?: number;
  rows?: number;
  onScrollProgress?: (percent: number) => void;
}

/** ScrollAreasViewports: a fixed-height region whose content scrolls; how far the reader has got is reported (ADR-0014). */
export function ScrollAreasViewports({
  height = 120,
  rows = 30,
  onScrollProgress,
}: ScrollAreasViewportsProps) {
  const [progress, setProgress] = useState(0);
  const bounded = Math.min(600, Math.max(40, Math.round(height)));

  function onScroll(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    const p = scrollPercent(el.scrollTop, el.scrollHeight, el.clientHeight);
    setProgress(p);
    onScrollProgress?.(p);
  }

  return (
    <div
      role="region"
      aria-label="Scrollable content"
      data-progress={progress}
      style={{ height: bounded, overflowY: "auto" }}
      onScroll={onScroll}
    >
      {Array.from({ length: rows }, (_, i) => (
        <p key={i}>Row {i + 1}</p>
      ))}
    </div>
  );
}
