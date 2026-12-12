import { useId, useState, type KeyboardEvent } from "react";

/**
 * Listbox kernel: a single-select listbox following the APG listbox pattern.
 * Focus stays on the listbox; the active option is announced through
 * `aria-activedescendant`. Keyboard: ArrowDown/ArrowUp move, Home/End jump,
 * Enter/Space select. Pure key handling lives in `nextOptionIndex` so the
 * behaviour is tested without a browser. No runtime dependency.
 */

export interface ListboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Next enabled option index for a key, or `current` when the key is not a
 * navigation key. Wraps neither way: ArrowDown at the end stays at the end,
 * as the APG listbox pattern specifies. Disabled options are skipped. Pure.
 */
export function nextOptionIndex(
  current: number,
  options: readonly ListboxOption[],
  key: string,
): number {
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  if (enabled.length === 0) return -1;
  const first = enabled[0] ?? -1;
  const last = enabled[enabled.length - 1] ?? -1;
  if (key === "Home") return first;
  if (key === "End") return last;
  if (key === "ArrowDown") {
    const after = enabled.find((i) => i > current);
    return after ?? current;
  }
  if (key === "ArrowUp") {
    const before = [...enabled].reverse().find((i) => i < current);
    return before ?? current;
  }
  return current;
}

export interface ListboxProps {
  label: string;
  options: readonly ListboxOption[];
  value?: string;
  onChange?: (value: string) => void;
}

/** Single-select listbox with APG keyboard behaviour and aria-activedescendant. */
export function Listbox({ label, options, value, onChange }: ListboxProps) {
  const baseId = useId();
  const [internal, setInternal] = useState<string | undefined>(undefined);
  const current = value ?? internal;
  const selectedIndex = options.findIndex((o) => o.value === current);
  const [active, setActive] = useState<number>(
    selectedIndex >= 0 ? selectedIndex : firstEnabled(options),
  );

  function choose(index: number) {
    const opt = options[index];
    if (!opt || opt.disabled) return;
    setActive(index);
    setInternal(opt.value);
    onChange?.(opt.value);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
      return;
    }
    const next = nextOptionIndex(active, options, e.key);
    if (next !== active && next >= 0) {
      e.preventDefault();
      setActive(next);
    }
  }

  const activeId = active >= 0 ? `${baseId}-opt-${active}` : undefined;

  return (
    <div
      role="listbox"
      aria-label={label}
      tabIndex={0}
      aria-activedescendant={activeId}
      onKeyDown={onKeyDown}
    >
      {options.map((o, i) => (
        <div
          key={o.value}
          id={`${baseId}-opt-${i}`}
          role="option"
          aria-selected={o.value === current}
          aria-disabled={o.disabled ? true : undefined}
          data-active={i === active ? "true" : undefined}
          onClick={() => choose(i)}
        >
          {o.label}
        </div>
      ))}
    </div>
  );
}

function firstEnabled(options: readonly ListboxOption[]): number {
  const i = options.findIndex((o) => !o.disabled);
  return i >= 0 ? i : 0;
}
