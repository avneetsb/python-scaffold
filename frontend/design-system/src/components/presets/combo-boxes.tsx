import { useId, useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "combo";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-combo-root] input { min-height: 44px; }",
);

/** Options whose text contains the query, case-insensitively, in their original order. An empty query keeps all. */
export function filterOptions(options: readonly string[], query: string): string[] {
  const q = query.trim().toLowerCase();
  if (q === "") return [...options];
  return options.filter((o) => o.toLowerCase().includes(q));
}

/** Index of the option reached by stepping from `current` by `delta`, wrapping; -1 when there are no options. */
export function stepOption(current: number, delta: number, count: number): number {
  if (count === 0) return -1;
  return (((current + delta) % count) + count) % count;
}

export interface ComboBoxesProps {
  options?: readonly string[];
  label?: string;
  onSelect?: (option: string) => void;
}

/**
 * ComboBoxes: type to narrow a list, then choose one; the chosen option is reported and the query is set to it (ADR-0014).
 * Follows the WAI-ARIA combobox pattern with a listbox popup: ArrowDown and ArrowUp move a highlighted option
 * (announced through aria-activedescendant), Enter chooses it, and Escape closes the list.
 */
export function ComboBoxes({
  options = ["Berlin", "Bordeaux", "Boston", "Tokyo"],
  label = "City",
  onSelect,
}: ComboBoxesProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (index: number) => `${uid}-option-${index}`;
  const matches = filterOptions(options, query);

  function choose(option: string) {
    setQuery(option);
    setOpen(false);
    setActive(-1);
    onSelect?.(option);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive(stepOption(active, event.key === "ArrowDown" ? 1 : -1, matches.length));
    } else if (event.key === "Enter" && open && matches[active] !== undefined) {
      event.preventDefault();
      choose(matches[active] as string);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div data-combo-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <label>
        {label}
        <input
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </label>
      {open && matches.length > 0 ? (
        <ul id={listId} role="listbox" aria-label={label}>
          {matches.map((o, i) => (
            <li
              key={o}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(o)}
            >
              {o}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
