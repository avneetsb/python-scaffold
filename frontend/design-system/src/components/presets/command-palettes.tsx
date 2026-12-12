import { useId, useState, type KeyboardEvent } from "react";

import { stepOption } from "./combo-boxes";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "palette";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-palette-root] input { min-height: 44px; }",
);

export interface PaletteCommand {
  id: string;
  label: string;
}

/** Commands whose label contains every word of the query, in their original order. An empty query keeps all. */
export function filterCommands(
  commands: readonly PaletteCommand[],
  query: string,
): PaletteCommand[] {
  const words = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return [...commands];
  return commands.filter((c) => {
    const label = c.label.toLowerCase();
    return words.every((w) => label.includes(w));
  });
}

export interface CommandPalettesProps {
  commands?: readonly PaletteCommand[];
  onRun?: (id: string) => void;
}

/**
 * CommandPalettes: a search box over every command; choosing one runs it and clears the search (ADR-0014).
 * The search box follows the WAI-ARIA combobox pattern: ArrowDown and ArrowUp move a highlighted command
 * (announced through aria-activedescendant), Enter runs it, and Escape closes the list.
 */
export function CommandPalettes({
  commands = [
    { id: "new", label: "New document" },
    { id: "export", label: "Export as PDF" },
    { id: "share", label: "Share link" },
  ],
  onRun,
}: CommandPalettesProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (index: number) => `${uid}-command-${index}`;
  const matches = filterCommands(commands, query);

  function run(command: PaletteCommand) {
    onRun?.(command.id);
    setQuery("");
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive(stepOption(active, event.key === "ArrowDown" ? 1 : -1, matches.length));
    } else if (event.key === "Enter" && open && matches[active] !== undefined) {
      event.preventDefault();
      run(matches[active] as PaletteCommand);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div data-palette-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="dialog" aria-label="Command palette">
        <input
          role="combobox"
          aria-label="Search commands"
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
        {open && matches.length > 0 ? (
          <ul id={listId} role="listbox" aria-label="Commands">
            {matches.map((c, i) => (
              <li
                key={c.id}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => run(c)}
              >
                {c.label}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
