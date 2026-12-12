import { useState } from "react";

import { filterOptions } from "./combo-boxes";

export interface AutocompleteInputsProps {
  suggestions?: readonly string[];
  label?: string;
  onSelect?: (value: string) => void;
}

/** AutocompleteInputs: free text with suggestions drawn from the list; picking one fills the field and reports it (ADR-0014). */
export function AutocompleteInputs({
  suggestions = ["Alice", "Alan", "Bianca", "Ben"],
  label = "Assignee",
  onSelect,
}: AutocompleteInputsProps) {
  const [text, setText] = useState("");
  const matches = text.trim() === "" ? [] : filterOptions(suggestions, text).slice(0, 5);
  return (
    <div>
      <input
        aria-label={label}
        aria-autocomplete="list"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <ul role="listbox" aria-label={`${label} suggestions`}>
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
