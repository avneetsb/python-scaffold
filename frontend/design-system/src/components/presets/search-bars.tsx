import { useId, useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "search-bar";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-search-root] input { padding-inline: 12px; }",
);

export interface SearchBarsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  onSearch?: (query: string) => void;
}

/**
 * SearchBars (research search-bars.md): a search landmark (role="search"), a real label, Enter
 * submits, Esc or the clear button empties the field and reports an empty query to onSearch so
 * results can reset. The id is per instance, so several bars can share a page.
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
  const inputId = useId();
  function set(next: string) {
    if (value === undefined) setInternal(next);
  }

  return (
    <form
      role="search"
      data-search-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
      className="ds-flex ds-items-center ds-gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch?.(current);
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <label className="ds-sr-only" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        type="search"
        className="ds-input"
        placeholder={placeholder}
        value={current}
        disabled={disabled}
        onChange={(event) => set(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && current.length > 0) {
            event.preventDefault();
            set("");
            onSearch?.("");
          }
        }}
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
