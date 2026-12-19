import { useState } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "resizable";
const STEP_PX = 50;
const CONTAINER_CSS = [
  "[data-resize-root] button { min-height: 44px; min-width: 44px; }",
  "[data-resize-root] [data-panel] { max-width: 100%; box-sizing: border-box; padding: 8px; }",
  containerRule(CONTAINER_NAME, "md", "[data-resize-root] [data-panel] { padding: 16px; }"),
].join("\n");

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
  disabled?: boolean;
}

/**
 * ResizablePanels: a panel the reader widens or narrows in fixed steps within its limits. The buttons are the
 * single-pointer and keyboard path; a step that would pass a limit is disabled, and the size is announced (ADR-0014).
 */
export function ResizablePanels({
  initial = 160,
  min = 120,
  max = 480,
  onResize,
  label = "Resizable panel",
  disabled = false,
}: ResizablePanelsProps) {
  const [size, setSize] = useState(clampSize(initial, min, max));

  function resize(next: number) {
    const clamped = clampSize(next, min, max);
    setSize(clamped);
    onResize?.(clamped);
  }

  return (
    <div data-resize-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div
        role="group"
        aria-label={label}
        data-panel
        data-size={size}
        style={{ width: `${size}px` }}
      >
        <p>Panel content</p>
      </div>
      <div>
        <button
          type="button"
          disabled={disabled || size <= min}
          onClick={() => resize(size - STEP_PX)}
        >
          Narrower
        </button>
        <button
          type="button"
          disabled={disabled || size >= max}
          onClick={() => resize(size + STEP_PX)}
        >
          Wider
        </button>
      </div>
      <p aria-live="polite">Width {size} px</p>
    </div>
  );
}
