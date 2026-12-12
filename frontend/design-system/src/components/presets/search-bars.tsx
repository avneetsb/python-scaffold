import { useState } from "react";

export interface SearchBarsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  onSearch?: (query: string) => void;
}

/**
 * SearchBars: a search field that submits on Enter and clears with its clear button. Clearing
 * reports an empty query to onSearch so the results can reset (ADR-0014).
 */
export function SearchBars({
  label = "Search",
  value,
  defaultValue = "",
  placeholder = "Search…",
  disabled = false,
  onSearch,
}: SearchBarsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  function set(next: string) {
    if (value === undefined) setInternal(next);
  }

  return (
    <form
      role="search"
      className="ds-flex ds-items-center ds-gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch?.(current);
      }}
    >
      <label className="ds-sr-only" htmlFor="search-bar-input">
        {label}
      </label>
      <input
        id="search-bar-input"
        type="search"
        className="ds-input"
        placeholder={placeholder}
        value={current}
        disabled={disabled}
        onChange={(event) => set(event.target.value)}
      />
      {current.length > 0 ? (
        <button
          type="button"
          aria-label="Clear search"
          disabled={disabled}
          onClick={() => {
            set("");
            onSearch?.("");
          }}
        >
          ×
        </button>
      ) : null}
    </form>
  );
}
