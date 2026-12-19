import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "chips";
const CONTAINER_CSS = [
  "[data-chips-root] ul { display: flex; flex-direction: column; align-items: flex-start; gap: var(--ds-space-2); list-style: none; margin: 0; padding: 0; }",
  "[data-chips-root] li { display: inline-flex; align-items: center; gap: var(--ds-space-1); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-full); background: var(--ds-surface-muted); color: var(--ds-text); padding: 0 var(--ds-space-1) 0 var(--ds-space-3); font-size: var(--ds-text-sm); }",
  "[data-chips-root] button { min-width: 44px; min-height: 44px; border: 0; background: transparent; color: var(--ds-text-muted); font: inherit; cursor: pointer; }",
  "[data-chips-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-500); outline-offset: 2px; }",
  "[data-chips-root] button:disabled { color: var(--ds-text-subtle); cursor: not-allowed; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-chips-root] ul { flex-direction: row; flex-wrap: wrap; align-items: center; }",
  ),
].join("\n");

export interface ChipsProps {
  items?: readonly string[];
  disabled?: boolean;
  onRemove?: (item: string, remaining: string[]) => void;
}

/** Chips: compact filters that can each be removed; removal reports the item and what remains (ADR-0014). */
export function Chips({
  items = ["Open", "Assigned to me", "High priority"],
  disabled = false,
  onRemove,
}: ChipsProps) {
  const [current, setCurrent] = useState<string[]>([...items]);

  function remove(item: string) {
    const remaining = current.filter((c) => c !== item);
    setCurrent(remaining);
    onRemove?.(item, remaining);
  }

  return (
    <div data-chips-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {current.length === 0 ? (
        <p>No filters applied.</p>
      ) : (
        <ul aria-label="Active filters">
          {current.map((item) => (
            <li key={item}>
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Remove filter ${item}`}
                disabled={disabled}
                onClick={() => remove(item)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
