import { useId, useState, type KeyboardEvent } from "react";
import { nextOptionIndex, type ListboxOption } from "./listbox";

/**
 * Combobox kernel (APG combobox pattern, list autocomplete): a text input that
 * filters a listbox popup. The input keeps focus; `aria-activedescendant`
 * points at the active option. ArrowDown opens the popup and moves the active
 * option; Enter selects; Escape closes; the popup is labelled through
 * `aria-controls`. Filtering is a pure helper (`filterOptions`). No runtime dependency.
 */

/** Options whose label contains the query, case-insensitively. An empty query keeps all. Pure. */
export function filterOptions(options: readonly ListboxOption[], query: string): ListboxOption[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return [...options];
  return options.filter((o) => o.label.toLowerCase().includes(q));
}

export interface ComboboxProps {
  label: string;
  options: readonly ListboxOption[];
  onSelect?: (value: string) => void;
}

/** Text input with a filtered listbox popup, following the APG combobox keyboard model. */
export function Combobox({ label, options, onSelect }: ComboboxProps) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [chosen, setChosen] = useState<string | null>(null);

  const visible = filterOptions(options, query);

  function choose(index: number) {
    const opt = visible[index];
    if (!opt || opt.disabled) return;
    setChosen(opt.value);
    setQuery(opt.label);
    setOpen(false);
    onSelect?.(opt.value);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(visible.findIndex((o) => !o.disabled));
        return;
      }
      setActive(nextOptionIndex(active, visible, "ArrowDown"));
      return;
    }
    if (e.key === "ArrowUp" && open) {
      e.preventDefault();
      setActive(nextOptionIndex(active, visible, "ArrowUp"));
      return;
    }
    if (e.key === "Enter" && open && active >= 0) {
      e.preventDefault();
      choose(active);
      return;
    }
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  }

  const activeId = open && active >= 0 ? `${baseId}-opt-${active}` : undefined;

  return (
    <div>
      <input
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
      />
      {open ? (
        <ul id={listId} role="listbox" aria-label={label}>
          {visible.map((o, i) => (
            <li
              key={o.value}
              id={`${baseId}-opt-${i}`}
              role="option"
              aria-selected={o.value === chosen}
              aria-disabled={o.disabled ? true : undefined}
              data-active={i === active ? "true" : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(i);
              }}
            >
              {o.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
