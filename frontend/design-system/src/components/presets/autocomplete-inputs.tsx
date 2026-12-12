import { useId, useState } from "react";

import { containerRule } from "../kernels/responsive";
import { filterOptions } from "./combo-boxes";

const CONTAINER_NAME = "autocomplete";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-autocomplete-root] input { padding-inline: 12px; }",
);

export interface AutocompleteInputsProps {
  suggestions?: readonly string[];
  label?: string;
  onSelect?: (value: string) => void;
}

/**
 * AutocompleteInputs (research autocomplete-inputs.md): APG list autocomplete with manual
 * selection. A visible label, aria-controls and aria-expanded tie the field to its listbox, and
 * focus alone never selects a value (WCAG 3.2.1). The local list is short, as the research advises.
 */
export function AutocompleteInputs({
  suggestions = ["Alice", "Alan", "Bianca", "Ben"],
  label = "Assignee",
  onSelect,
}: AutocompleteInputsProps) {
  const [text, setText] = useState("");
  const listId = useId();
  const inputId = useId();
  const matches = text.trim() === "" ? [] : filterOptions(suggestions, text).slice(0, 5);
  return (
    <div
      data-autocomplete-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={matches.length > 0}
        autoComplete="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <ul id={listId} role="listbox" aria-label={`${label} suggestions`}>
        {matches.map((m) => (
          <li key={m} role="option">
            <button
              type="button"
              onClick={() => {
                setText(m);
                onSelect?.(m);
              }}
            >
              {m}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
