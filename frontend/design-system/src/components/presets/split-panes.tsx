import { useId, useState, type KeyboardEvent } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "split";
const STEP_PERCENT = 5;
const CONTAINER_CSS = [
  "[data-split-root] [role='separator'] { min-width: 44px; cursor: col-resize; border-inline: 1px solid var(--ds-border); }",
  "[data-split-root] button { min-height: 44px; min-width: 44px; }",
  "[data-split-root] [data-pane] { padding: 8px; min-width: 0; overflow: auto; }",
  containerRule(CONTAINER_NAME, "md", "[data-split-root] [data-pane] { padding: 16px; }"),
].join("\n");

/** The divider position as a percentage, kept between the two minimums so neither side can vanish. */
export function clampSplit(percent: number, minPercent: number): number {
  if (!Number.isFinite(percent)) return 50;
  return Math.min(100 - minPercent, Math.max(minPercent, percent));
}

/**
 * The divider position after a key, following the WAI-ARIA window splitter: Left and Right move it one step, Home
 * gives the primary pane its smallest size, End its largest. Other keys leave it where it is.
 */
export function splitForKey(percent: number, key: string, minPercent: number): number {
  if (key === "ArrowLeft") return clampSplit(percent - STEP_PERCENT, minPercent);
  if (key === "ArrowRight") return clampSplit(percent + STEP_PERCENT, minPercent);
  if (key === "Home") return clampSplit(minPercent, minPercent);
  if (key === "End") return clampSplit(100 - minPercent, minPercent);
  return clampSplit(percent, minPercent);
}

export interface SplitPanesProps {
  initial?: number;
  minPercent?: number;
  onMove?: (percent: number) => void;
  label?: string;
  disabled?: boolean;
}

/**
 * SplitPanes: two panes side by side with a divider. The divider is a focusable separator (role separator, with its
 * value and limits in aria-valuenow, aria-valuemin and aria-valuemax) that Left, Right, Home and End move; two buttons
 * move it for pointer users. Neither pane can go below its minimum (ADR-0014).
 */
export function SplitPanes({
  initial = 40,
  minPercent = 10,
  onMove,
  label = "Split view",
  disabled = false,
}: SplitPanesProps) {
  const [split, setSplit] = useState(clampSplit(initial, minPercent));
  const uid = useId();
  const primaryId = `${uid}-primary`;

  function move(next: number) {
    const clamped = clampSplit(next, minPercent);
    setSplit(clamped);
    onMove?.(clamped);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const next = splitForKey(split, event.key, minPercent);
    if (next !== split) {
      event.preventDefault();
      move(next);
    }
  }

  return (
    <div
      data-split-root
      data-split={split}
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div style={{ display: "flex", alignItems: "stretch", minHeight: "120px" }}>
        <div id={primaryId} data-pane="primary" style={{ width: `${split}%` }}>
          Primary pane
        </div>
        <div
          role="separator"
          tabIndex={disabled ? -1 : 0}
          aria-orientation="vertical"
          aria-label="Divider"
          aria-controls={primaryId}
          aria-valuenow={split}
          aria-valuemin={minPercent}
          aria-valuemax={100 - minPercent}
          aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
        />
        <div data-pane="secondary" style={{ flex: 1 }}>
          Secondary pane
        </div>
      </div>
      <div>
        <button type="button" disabled={disabled} onClick={() => move(split - STEP_PERCENT)}>
          Move divider left
        </button>
        <button type="button" disabled={disabled} onClick={() => move(split + STEP_PERCENT)}>
          Move divider right
        </button>
      </div>
    </div>
  );
}
