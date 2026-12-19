import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "stepper";
const CONTAINER_CSS = [
  "[data-stepper-root] [data-stepper-steps] { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }",
  "[data-stepper-root] button { min-height: 44px; min-width: 44px; padding-inline: 12px; }",
  "[data-stepper-root] [data-stepper-actions] { display: flex; gap: 8px; margin-top: 8px; }",
  "[data-stepper-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-stepper-root] [data-stepper-steps] { flex-direction: row; } [data-stepper-root] [data-stepper-actions] { justify-content: flex-end; }",
  ),
].join("\n");

export interface StepperWizardsProps {
  steps?: readonly string[];
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  label?: string;
  invalid?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

/** Keeps a step index within 0 to count-1. */
export function clampStep(step: number, count: number): number {
  if (count < 1 || !Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, Math.round(step)), count - 1);
}

/**
 * StepperWizards: a linear multi-step flow with Back and Next, bounded at the first and last step. The current step
 * carries aria-current="step". When the current step is invalid, Next is blocked and the reason is announced.
 */
export function StepperWizards({
  steps = ["Details", "Review", "Confirm"],
  defaultStep = 0,
  onStepChange,
  label = "Progress",
  invalid = false,
  disabled = false,
  loading = false,
}: StepperWizardsProps) {
  const [current, setCurrent] = useState(clampStep(defaultStep, steps.length));

  function go(next: number) {
    const target = clampStep(next, steps.length);
    setCurrent(target);
    onStepChange?.(target);
  }

  if (loading) return <p role="status">Loading steps…</p>;
  if (steps.length === 0) return <p>No steps to show.</p>;

  const at = clampStep(current, steps.length);
  const nextBlocked = disabled || invalid || at === steps.length - 1;
  return (
    <div data-stepper-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <ol aria-label={label} data-stepper-steps>
        {steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === at ? "step" : undefined}
            data-complete={i < at}
            style={{ color: i > at ? "var(--ds-text-subtle)" : "var(--ds-text)" }}
          >
            {i < at ? "✓ " : ""}
            {name}
          </li>
        ))}
      </ol>
      {invalid ? <p role="alert">Complete this step before continuing.</p> : null}
      <div data-stepper-actions>
        <button type="button" disabled={disabled || at === 0} onClick={() => go(at - 1)}>
          Back
        </button>
        <button type="button" disabled={nextBlocked} onClick={() => go(at + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
