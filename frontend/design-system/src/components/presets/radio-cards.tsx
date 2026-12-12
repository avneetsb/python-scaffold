import { useId, useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "radio-card";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-cards-root] .ds-card { padding: 16px; }",
);

export interface RadioCardsProps {
  label?: string;
  options?: ReadonlyArray<{ value: string; title: string; description?: string }>;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

const DEFAULT_OPTIONS = [
  { value: "starter", title: "Starter", description: "For one project." },
  { value: "team", title: "Team", description: "For up to ten people." },
];

/**
 * RadioCards: a radio group where each option is a card with a title and description. The selected
 * card is marked with aria-checked on its radio, and the whole card is the click target (ADR-0014).
 * With no options it says so instead of rendering an empty group.
 */
export function RadioCards({
  label = "Plan",
  options = DEFAULT_OPTIONS,
  value,
  defaultValue,
  disabled = false,
  onChange,
}: RadioCardsProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value ?? internal;
  const name = useId();

  function choose(next: string) {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  }

  if (options.length === 0) return <p aria-label={label}>No plans to choose from.</p>;

  return (
    <div data-cards-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="radiogroup" aria-label={label} className="ds-grid ds-gap-2 ds-grid-md-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`ds-block ds-card ds-clickable${current === option.value ? " ds-card--selected" : ""}`}
          >
            <input
              type="radio"
              className="ds-sr-only"
              name={name}
              value={option.value}
              checked={current === option.value}
              disabled={disabled}
              onChange={() => choose(option.value)}
            />
            <span className="ds-block ds-font-semibold">{option.title}</span>
            {option.description ? (
              <span className="ds-block ds-text-sm">{option.description}</span>
            ) : null}
          </label>
        ))}
      </div>
    </div>
  );
}
