/** Completed steps kept within 0 to the total, rounding fractions; a non-finite value counts as 0. */
export function completedSteps(done: number, total: number): number {
  if (!Number.isFinite(done) || total < 1) return 0;
  return Math.min(Math.max(0, Math.round(done)), total);
}

export interface SteppedProgressBarsProps {
  steps?: readonly string[];
  done?: number;
  label?: string;
}

/** SteppedProgressBars: progress through named steps; the count of completed steps is clamped to the step list (ADR-0014). */
export function SteppedProgressBars({
  steps = ["Account", "Address", "Payment", "Review"],
  done = 0,
  label = "Checkout progress",
}: SteppedProgressBarsProps) {
  const finished = completedSteps(done, steps.length);
  return (
    <div aria-label={label} data-completed={finished} data-total={steps.length}>
      {steps.map((name, i) => (
        <span key={name} data-state={i < finished ? "complete" : "upcoming"}>
          {name}
        </span>
      ))}
      <span>
        {finished} of {steps.length} complete
      </span>
    </div>
  );
}
