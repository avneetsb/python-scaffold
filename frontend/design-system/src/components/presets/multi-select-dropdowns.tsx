import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "multi-select";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-multi-root] label { padding-inline: 8px; }",
);

/** Adds the option if absent, removes it if present; the result keeps the option order of the list. */
export function toggleOption(
  options: readonly string[],
  selected: readonly string[],
  option: string,
): string[] {
  const set = new Set(selected);
  if (set.has(option)) set.delete(option);
  else set.add(option);
  return options.filter((o) => set.has(o));
}

export interface MultiSelectDropdownsProps {
  options?: readonly string[];
  initial?: readonly string[];
  onChange?: (selected: string[]) => void;
  label?: string;
}

/** MultiSelectDropdowns: choose any number of options; the full selection is reported in list order after each change; with no options it says so (ADR-0014). */
export function MultiSelectDropdowns({
  options = ["Email", "SMS", "Push"],
  initial = [],
  onChange,
  label = "Channels",
}: MultiSelectDropdownsProps) {
  const [selected, setSelected] = useState<string[]>(options.filter((o) => initial.includes(o)));
  if (options.length === 0) return <p aria-label={label}>No channels to choose from.</p>;
  return (
    <div data-multi-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <fieldset aria-label={label}>
        {options.map((option) => {
          const on = selected.includes(option);
          return (
            <label key={option}>
              <input
                type="checkbox"
                checked={on}
                onChange={() => {
                  const next = toggleOption(options, selected, option);
                  setSelected(next);
                  onChange?.(next);
                }}
              />
              {option}
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
