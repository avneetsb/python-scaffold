import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "progresstrack";
const CONTAINER_CSS = [
  "[data-progress-tracker-root] ol { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }",
  "[data-progress-tracker-root] li { display: flex; align-items: center; gap: 8px; min-height: 44px; }",
  "[data-progress-tracker-root] li::after { content: attr(data-state-label); font-size: var(--ds-text-xs); color: var(--ds-text-muted); margin-inline-start: auto; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-progress-tracker-root] ol { flex-direction: row; } [data-progress-tracker-root] li { flex-direction: column; flex: 1; text-align: center; }",
  ),
].join("\n");

/** Index of the current step, kept within the list; with no steps the index is -1. */
export function currentStepIndex(index: number, count: number): number {
  if (count < 1) return -1;
  if (!Number.isFinite(index)) return 0;
  return Math.min(Math.max(0, Math.round(index)), count - 1);
}

export interface ProgressTrackersProps {
  steps?: readonly string[];
  current?: number;
  label?: string;
  loading?: boolean;
}

const STATE_WORD = { done: "Done", current: "Current", todo: "To do" } as const;

/**
 * ProgressTrackers: an ordered list of stages. The current stage carries aria-current="step", earlier stages read as
 * done and later ones as to do. The state word is drawn by CSS from data-state-label, so the item text is the step name
 * and the state is written out, not conveyed by colour alone.
 */
export function ProgressTrackers({
  steps = ["Order placed", "Packed", "Shipped", "Delivered"],
  current = 0,
  label = "Order progress",
  loading = false,
}: ProgressTrackersProps) {
  if (loading) return <p role="status">Loading progress…</p>;
  if (steps.length === 0) return <p>No stages yet.</p>;
  const at = currentStepIndex(current, steps.length);
  return (
    <div
      data-progress-tracker-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <ol aria-label={label}>
        {steps.map((step, i) => {
          const state = i < at ? "done" : i === at ? "current" : "todo";
          return (
            <li
              key={step}
              aria-current={i === at ? "step" : undefined}
              data-state={state}
              data-state-label={STATE_WORD[state]}
              style={{ color: state === "todo" ? "var(--ds-text-subtle)" : "var(--ds-text)" }}
            >
              {step}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
