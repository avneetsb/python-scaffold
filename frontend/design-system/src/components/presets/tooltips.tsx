import { useState } from "react";

export interface TooltipsProps {
  text?: string;
  children?: React.ReactNode;
}

/** Tooltips: a short hint shown while the control is hovered or focused, and hidden when it is left (ADR-0014). */
export function Tooltips({
  text = "More information",
  children = "Hover or focus me",
}: TooltipsProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span tabIndex={0} aria-describedby="tooltip-text">
        {children}
      </span>
      {visible ? (
        <span role="tooltip" id="tooltip-text">
          {text}
        </span>
      ) : null}
    </span>
  );
}
