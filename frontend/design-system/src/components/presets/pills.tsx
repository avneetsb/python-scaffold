import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "pills";
const CONTAINER_CSS = [
  "[data-pills-root] [role=group] { display: flex; flex-direction: column; align-items: flex-start; gap: var(--ds-space-2); }",
  "[data-pills-root] button { min-height: 44px; min-width: 44px; padding: 0 var(--ds-space-3); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-full); background: var(--ds-surface); color: var(--ds-text); font: inherit; font-size: var(--ds-text-sm); cursor: pointer; }",
  "[data-pills-root] button[aria-pressed=true] { background: var(--ds-color-brand-600); border-color: var(--ds-color-brand-600); color: var(--ds-color-neutral-0); }",
  "[data-pills-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-500); outline-offset: 2px; }",
  "[data-pills-root] button:disabled { color: var(--ds-text-subtle); border-color: var(--ds-border); cursor: not-allowed; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-pills-root] [role=group] { flex-direction: row; flex-wrap: wrap; align-items: center; }",
  ),
].join("\n");

export interface PillsProps {
  items?: readonly string[];
  defaultSelected?: readonly string[];
  disabled?: boolean;
  onChange?: (selected: string[]) => void;
  label?: string;
}

/** Pills: toggleable chips; the selected set is reported in full after each toggle (ADR-0014). */
export function Pills({
  items = ["Design", "Code", "Review"],
  defaultSelected = [],
  disabled = false,
  onChange,
  label = "Tags",
}: PillsProps) {
  const [selected, setSelected] = useState<string[]>([...defaultSelected]);

  function toggle(item: string) {
    const next = selected.includes(item) ? selected.filter((s) => s !== item) : [...selected, item];
    setSelected(next);
    onChange?.(next);
  }

  return (
    <div data-pills-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {items.length === 0 ? (
        <p>No tags to choose from.</p>
      ) : (
        <div role="group" aria-label={label}>
          {items.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={selected.includes(item)}
              disabled={disabled}
              onClick={() => toggle(item)}
            >
              {selected.includes(item) ? <span aria-hidden="true">✓ </span> : null}
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
