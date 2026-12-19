import { useState } from "react";
import { ToggleButton } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "toggle-button";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-toggle-root] button { padding-inline: 16px; }",
);

/**
 * ToggleButtons (research toggle-buttons.md): a button that stays pressed until pressed again.
 * The accessible label never changes between states (APG). The pressed state is also shown by
 * a visible tick mark in an aria-hidden span, so it is not carried by colour alone (Carbon) and
 * the accessible name stays the label. Enter and Space flip the state through the kernel control.
 */
export interface ToggleButtonsProps {
  label?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  disabled?: boolean;
  onChange?: (pressed: boolean) => void;
}

export function ToggleButtons({
  label = "Bold",
  pressed,
  defaultPressed = false,
  disabled = false,
  onChange,
}: ToggleButtonsProps) {
  const [inner, setInner] = useState(defaultPressed);
  const on = pressed ?? inner;
  return (
    <div data-toggle-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <ToggleButton
        pressed={on}
        disabled={disabled}
        onChange={(next: boolean) => {
          setInner(next);
          onChange?.(next);
        }}
      >
        <span aria-hidden="true">{on ? "✓ " : ""}</span>
        {label}
      </ToggleButton>
    </div>
  );
}
