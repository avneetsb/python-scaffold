import { useState } from "react";

import { Checkbox } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "tri-state";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-tri-root] label { padding-inline: 8px; }",
);

export interface IndeterminateTriStateCheckboxesProps {
  label?: string;
  items?: readonly string[];
  disabled?: boolean;
  onChange?: (selected: string[]) => void;
}

const DEFAULT_ITEMS = ["Email", "SMS", "Push"];

/**
 * IndeterminateTriStateCheckboxes: a parent "select all" box whose state is derived from its children.
 * None selected is unchecked, every item selected is checked, and anything in between is indeterminate
 * (aria-checked="mixed"). Clicking the parent selects all, or clears everything when all are selected.
 */
export function IndeterminateTriStateCheckboxes({
  label = "Select all",
  items = DEFAULT_ITEMS,
  disabled = false,
  onChange,
}: IndeterminateTriStateCheckboxesProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const all = items.length > 0 && items.every((item) => selected.includes(item));
  const some = selected.length > 0 && !all;

  function set(next: string[]) {
    setSelected(next);
    onChange?.(next);
  }

  return (
    <fieldset
      className="ds-stack-1"
      data-tri-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <Checkbox
        label={label}
        checked={all}
        indeterminate={some}
        disabled={disabled}
        onChange={() => set(all ? [] : [...items])}
      />
      {items.map((item) => (
        <div key={item} className="ds-pl-4">
          <Checkbox
            label={item}
            checked={selected.includes(item)}
            disabled={disabled}
            onChange={(checked) =>
              set(checked ? [...selected, item] : selected.filter((s) => s !== item))
            }
          />
        </div>
      ))}
    </fieldset>
  );
}
