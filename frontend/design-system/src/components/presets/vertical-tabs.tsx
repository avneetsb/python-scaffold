import { useState, type KeyboardEvent } from "react";

import { stepIndex } from "./horizontal-tabs";

export interface VerticalTabsProps {
  tabs?: ReadonlyArray<{ id: string; label: string }>;
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
}

const DEFAULT_TABS = [
  { id: "profile", label: "Profile" },
  { id: "billing", label: "Billing" },
  { id: "security", label: "Security" },
];

/** VerticalTabs: tabs stacked on the side; up and down arrows move and wrap (ADR-0014). */
export function VerticalTabs({
  tabs = DEFAULT_TABS,
  defaultValue,
  onChange,
  label = "Account",
}: VerticalTabsProps) {
  const [current, setCurrent] = useState(defaultValue ?? tabs[0]?.id ?? "");

  function select(id: string) {
    setCurrent(id);
    onChange?.(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const index = tabs.findIndex((t) => t.id === current);
      const next = tabs[stepIndex(index, event.key === "ArrowDown" ? 1 : -1, tabs.length)];
      if (next) select(next.id);
    }
  }

  return (
    <div
      role="tablist"
      aria-orientation="vertical"
      aria-label={label}
      className="ds-flex ds-flex-col ds-gap-1"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === current}
          onClick={() => select(tab.id)}
          onKeyDown={onKeyDown}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
