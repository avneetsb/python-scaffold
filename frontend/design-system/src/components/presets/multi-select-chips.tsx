import { useState } from "react";

import { toggleOption } from "./multi-select-dropdowns";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "chips";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-chips-root] button { min-height: 44px; }",
);

export interface MultiSelectChipsProps {
  options?: readonly string[];
  initial?: readonly string[];
  onChange?: (selected: string[]) => void;
  label?: string;
}

/** MultiSelectChips: chips that toggle on and off; the full selection is reported in list order after each change; with no options it says so (ADR-0014). */
export function MultiSelectChips({
  options = ["Urgent", "Billing", "Bug"],
  initial = [],
  onChange,
  label = "Labels",
}: MultiSelectChipsProps) {
  const [selected, setSelected] = useState<string[]>(options.filter((o) => initial.includes(o)));
  if (options.length === 0) return <p aria-label={label}>No labels to choose from.</p>;
  return (
    <div data-chips-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="group" aria-label={label}>
        {options.map((option) => {
          const on = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              onClick={() => {
                const next = toggleOption(options, selected, option);
                setSelected(next);
                onChange?.(next);
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
