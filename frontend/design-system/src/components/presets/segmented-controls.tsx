import { useId, useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";
import { nextRovingIndex } from "../kernels/roving";

const CONTAINER_NAME = "segmented";
const CONTAINER_CSS = [
  "[data-segmented-root] [role=radio] { min-height: 44px; min-width: 44px; padding-inline: 12px; }",
  "[data-segmented-root] [role=radio]:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-segmented-root] [role=radiogroup] { display: flex; width: 100%; } [data-segmented-root] [role=radio] { flex: 1; }",
  ),
].join("\n");

export interface SegmentedControlsProps {
  options?: ReadonlyArray<{ value: string; label: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
}

const DEFAULT_OPTIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

/**
 * SegmentedControls: one choice from a short set, shown as connected segments (APG radio group pattern). Only the
 * selected segment is in the tab order; the arrow keys move and select with wrap.
 */
export function SegmentedControls({
  options = DEFAULT_OPTIONS,
  value,
  defaultValue,
  onChange,
  disabled = false,
  loading = false,
  label = "Range",
}: SegmentedControlsProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const uid = useId();
  const selected = value ?? internal;

  function select(next: string) {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = options.findIndex((o) => o.value === selected);
    const next = nextRovingIndex(index, options.length, event.key, "both");
    if (next < 0 || next === index) return;
    event.preventDefault();
    const option = options[next];
    if (!option) return;
    select(option.value);
    document.getElementById(`${uid}-${option.value}`)?.focus();
  }

  let content;
  if (loading) content = <p role="status">Loading options…</p>;
  else if (options.length === 0) content = <p>No options available.</p>;
  else
    content = (
      <div
        role="radiogroup"
        aria-label={label}
        style={{
          display: "inline-flex",
          border: "1px solid var(--ds-border-strong)",
          borderRadius: "var(--ds-radius-md)",
          overflow: "hidden",
        }}
      >
        {options.map((option, i) => {
          const active = selected === option.value;
          const index = options.findIndex((o) => o.value === selected);
          const focusable = active || (index < 0 && i === 0);
          return (
            <button
              key={option.value}
              id={`${uid}-${option.value}`}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={focusable ? 0 : -1}
              disabled={disabled}
              onClick={() => select(option.value)}
              onKeyDown={onKeyDown}
              style={{
                border: "none",
                borderLeft: i === 0 ? "none" : "1px solid var(--ds-border-strong)",
                borderRadius: 0,
                background: active ? "var(--ds-color-brand-600)" : "var(--ds-surface)",
                color: active ? "var(--ds-color-neutral-0)" : "var(--ds-text)",
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    );

  return (
    <div
      data-segmented-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
