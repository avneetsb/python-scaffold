import { useState } from "react";

export interface PillsProps {
  items?: readonly string[];
  defaultSelected?: readonly string[];
  onChange?: (selected: string[]) => void;
  label?: string;
}

/** Pills: toggleable chips; the selected set is reported in full after each toggle (ADR-0014). */
export function Pills({
  items = ["Design", "Code", "Review"],
  defaultSelected = [],
  onChange,
  label = "Tags",
}: PillsProps) {
  const [selected, setSelected] = useState<string[]>([...defaultSelected]);

  function toggle(item: string) {
    const next = selected.includes(item) ? selected.filter((s) => s !== item) : [...selected, item];
    setSelected(next);
    onChange?.(next);
  }

  if (items.length === 0) return <p aria-label={label}>No tags to choose from.</p>;

  return (
    <div role="group" aria-label={label} className="ds-flex ds-flex-wrap ds-gap-2">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={selected.includes(item)}
          onClick={() => toggle(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
