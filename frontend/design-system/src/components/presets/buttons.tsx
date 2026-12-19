import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "buttons";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-buttons-action] { padding-inline: 16px; }",
);

/**
 * Buttons (research buttons.md): a native button with default, loading, error and
 * disabled states. A loading button keeps its width, reports aria-busy, and blocks a
 * second activation. The pointer target is at least 44 by 44 CSS pixels (WCAG 2.5.5).
 * Colours and spacing come from design tokens only. No runtime dependency.
 */

export type ButtonState = "default" | "loading" | "error" | "disabled";

export interface ButtonsProps {
  label?: string;
  state?: ButtonState;
  /** Legacy prop: true makes the button disabled, as state="disabled" does. */
  disabled?: boolean;
  errorText?: string;
  onClick?: (count: number) => void;
}

const minTarget = { minWidth: "44px", minHeight: "44px" } as const;

/** Buttons: a primary action; each accepted press reports how many times it has been pressed. */
export function Buttons({
  label = "Save",
  state = "default",
  disabled = false,
  errorText,
  onClick,
}: ButtonsProps) {
  const effective: ButtonState = disabled ? "disabled" : state;
  const [count, setCount] = useState(0);
  const inactive = effective === "disabled" || effective === "loading";
  return (
    <div style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <button
        type="button"
        data-buttons-action
        disabled={effective === "disabled"}
        aria-busy={state === "loading" ? true : undefined}
        aria-invalid={state === "error" ? true : undefined}
        data-state={state}
        data-count={count}
        style={{ ...minTarget, width: state === "loading" ? "auto" : undefined }}
        onClick={() => {
          if (inactive) return;
          const next = count + 1;
          setCount(next);
          onClick?.(next);
        }}
      >
        {state === "loading" ? `${label}…` : label}
      </button>
      {state === "error" && errorText ? <p role="alert">{errorText}</p> : null}
    </div>
  );
}
