import { useState } from "react";

export interface ChipsProps {
  items?: readonly string[];
  onRemove?: (item: string, remaining: string[]) => void;
}

/** Chips: compact filters that can each be removed; removal reports the item and what remains (ADR-0014). */
export function Chips({
  items = ["Open", "Assigned to me", "High priority"],
  onRemove,
}: ChipsProps) {
  const [current, setCurrent] = useState<string[]>([...items]);

  function remove(item: string) {
    const remaining = current.filter((c) => c !== item);
    setCurrent(remaining);
    onRemove?.(item, remaining);
  }

  if (current.length === 0) return <p aria-label="Active filters">No filters applied.</p>;

  return (
    <ul aria-label="Active filters">
      {current.map((item) => (
        <li key={item}>
          <span>{item}</span>
          <button type="button" aria-label={`Remove filter ${item}`} onClick={() => remove(item)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
