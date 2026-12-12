import { useState } from "react";

export interface SplitButtonsProps {
  primary?: string;
  options?: readonly string[];
  onChoose?: (choice: string) => void;
}

/**
 * SplitButtons: a primary action with a menu of alternatives; the primary and each option report the chosen action (ADR-0014).
 * With no alternatives the menu toggle is not shown, so the control never offers an empty menu.
 */
export function SplitButtons({
  primary = "Publish",
  options = ["Schedule", "Save draft"],
  onChoose,
}: SplitButtonsProps) {
  const [open, setOpen] = useState(false);

  function choose(choice: string) {
    onChoose?.(choice);
    setOpen(false);
  }

  return (
    <div>
      <button type="button" onClick={() => choose(primary)}>
        {primary}
      </button>
      {options.length > 0 ? (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="More publish options"
          onClick={() => setOpen((o) => !o)}
        >
          ▾
        </button>
      ) : null}
      {open && options.length > 0 ? (
        <ul role="menu">
          {options.map((option) => (
            <li key={option} role="none">
              <button type="button" role="menuitem" onClick={() => choose(option)}>
                {option}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
