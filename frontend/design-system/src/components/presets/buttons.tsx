import { useState } from "react";

export interface ButtonsProps {
  label?: string;
  disabled?: boolean;
  onClick?: (count: number) => void;
}

/** Buttons: a primary action; each press reports how many times it has been pressed (ADR-0014). */
export function Buttons({ label = "Save", disabled = false, onClick }: ButtonsProps) {
  const [count, setCount] = useState(0);
  return (
    <button
      type="button"
      disabled={disabled}
      data-count={count}
      onClick={() => {
        const next = count + 1;
        setCount(next);
        onClick?.(next);
      }}
    >
      {label}
    </button>
  );
}
