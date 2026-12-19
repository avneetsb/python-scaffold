import { useState, type UIEvent } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "scrollarea";
const CONTAINER_CSS = [
  "[data-scroll-root] [data-scroll-region] li { min-height: 44px; display: flex; align-items: center; }",
  "[data-scroll-root] [data-scroll-region] { padding: 0 8px; box-sizing: border-box; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-scroll-root] [data-scroll-region] { padding: 0 16px; }",
  ),
].join("\n");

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
  loading?: boolean;
  error?: string;
}

/**
 * ScrollAreasViewports: a fixed-height region whose rows scroll. The region is keyboard-focusable and named, so arrow keys
 * scroll it without a pointer. How far the reader has got is reported as a percentage (ADR-0014).
 */
export function ScrollAreasViewports({
  height = 120,
  rows = 12,
  onScrollProgress,
  loading = false,
  error,
}: ScrollAreasViewportsProps) {
  const [progress, setProgress] = useState(0);

  function onScroll(event: UIEvent<HTMLDivElement>) {
    const el = event.currentTarget;
    const next = scrollPercent(el.scrollTop, el.scrollHeight, el.clientHeight);
    setProgress(next);
    onScrollProgress?.(next);
  }

  const lines = Array.from({ length: rows }, (_, i) => `Row ${i + 1}`);
  return (
    <div
      data-scroll-root
      data-progress={progress}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading rows
        </p>
      ) : rows === 0 ? (
        <p>Nothing to scroll.</p>
      ) : (
        <>
          <div
            role="region"
            aria-label="Scrollable content"
            tabIndex={0}
            data-scroll-region
            onScroll={onScroll}
            style={{ height: `${height}px`, overflowY: "auto" }}
          >
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <p>Scrolled {progress}%</p>
        </>
      )}
    </div>
  );
}
