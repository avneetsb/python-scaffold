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
}

/** ProgressTrackers: a vertical list of stages; the current stage is marked and earlier stages read as done (ADR-0014). */
export function ProgressTrackers({
  steps = ["Order placed", "Packed", "Shipped", "Delivered"],
  current = 0,
  label = "Order progress",
}: ProgressTrackersProps) {
  const at = currentStepIndex(current, steps.length);
  return (
    <ol aria-label={label}>
      {steps.map((step, i) => (
        <li
          key={step}
          aria-current={i === at ? "step" : undefined}
          data-state={i < at ? "done" : i === at ? "current" : "todo"}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
