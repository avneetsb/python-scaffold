import { useState } from "react";

export interface StepperWizardsProps {
  steps?: readonly string[];
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  label?: string;
}

/** Keeps a step index within 0 to count-1. */
export function clampStep(step: number, count: number): number {
  if (count < 1 || !Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, Math.round(step)), count - 1);
}

/** StepperWizards: a multi-step flow with back and next, bounded at the first and last step (ADR-0014). */
export function StepperWizards({
  steps = ["Details", "Review", "Confirm"],
  defaultStep = 0,
  onStepChange,
  label = "Progress",
}: StepperWizardsProps) {
  const [current, setCurrent] = useState(clampStep(defaultStep, steps.length));

  function go(next: number) {
    const target = clampStep(next, steps.length);
    setCurrent(target);
    onStepChange?.(target);
  }

  return (
    <div>
      <ol aria-label={label} className="ds-flex ds-gap-2">
        {steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === current ? "step" : undefined}
            data-complete={i < current}
          >
            {name}
          </li>
        ))}
      </ol>
      <div className="ds-flex ds-gap-2">
        <button type="button" disabled={current === 0} onClick={() => go(current - 1)}>
          Back
        </button>
        <button
          type="button"
          disabled={current === steps.length - 1}
          onClick={() => go(current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
