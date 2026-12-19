import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "stepper";
const CONTAINER_CSS = [
  "[data-stepped-root] [data-stepped] { display: flex; flex-direction: column; gap: var(--ds-space-2); margin: 0; padding: 0; list-style: none; }",
  "[data-stepped-root] [data-stepped-step] { padding: var(--ds-space-2) var(--ds-space-3); color: var(--ds-text-muted); border-top: 4px solid var(--ds-border-strong); }",
  '[data-stepped-root] [data-stepped-step][data-state="complete"] { color: var(--ds-text); border-top-color: var(--ds-color-brand-600); }',
  '[data-stepped-root] [data-stepped-step][aria-current="step"] { color: var(--ds-text); font-weight: var(--ds-weight-semibold); }',
  "[data-stepped-root] [data-stepped-summary] { margin: var(--ds-space-2) 0 0; color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    "stepper",
    "md",
    "[data-stepped-root] [data-stepped] { flex-direction: row; } [data-stepped-root] [data-stepped-step] { flex: 1; }",
  ),
].join("\n");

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

/** SteppedProgressBars: progress through named steps as a named list, with the next step marked as current and the count stated in words; an empty step list says so (ADR-0014). */
export function SteppedProgressBars({
  steps = ["Account", "Address", "Payment", "Review"],
  done = 0,
  label = "Checkout progress",
}: SteppedProgressBarsProps) {
  const finished = completedSteps(done, steps.length);
  return (
    <div data-stepped-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <ol aria-label={label} data-stepped data-completed={finished} data-total={steps.length}>
        {steps.map((name, i) => (
          <li
            key={name}
            data-stepped-step
            data-state={i < finished ? "complete" : "upcoming"}
            aria-current={i === finished && finished < steps.length ? "step" : undefined}
          >
            {name}
          </li>
        ))}
      </ol>
      <p data-stepped-summary>
        {steps.length === 0 ? "No steps to show." : `${finished} of ${steps.length} complete`}
      </p>
    </div>
  );
}
