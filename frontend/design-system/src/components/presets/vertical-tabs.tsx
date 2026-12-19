import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { nextRovingIndex } from "../kernels/roving";

const CONTAINER_NAME = "vtabs";
const CONTAINER_CSS = [
  "[data-vtabs-root] [role=tab] { min-height: 44px; min-width: 44px; text-align: start; }",
  "[data-vtabs-root] [role=tab]:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-vtabs-root] [role=tablist] { display: flex; flex-direction: column; gap: 4px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-vtabs-root] { flex-direction: row; } [data-vtabs-root] [role=tablist] { min-width: 176px; } [data-vtabs-root] [role=tabpanel] { flex: 1; padding-inline: 16px; }",
  ),
].join("\n");

export interface VerticalTabsProps {
  tabs?: ReadonlyArray<{ id: string; label: string }>;
  panels?: Readonly<Record<string, ReactNode>>;
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

const DEFAULT_TABS = [
  { id: "profile", label: "Profile" },
  { id: "billing", label: "Billing" },
  { id: "security", label: "Security" },
];

/**
 * VerticalTabs: a tab list with aria-orientation="vertical" beside its panel (APG tabs pattern). Up and Down move
 * and select with wrap; Home and End go to the ends. Below md the list sits above the panel.
 */
export function VerticalTabs({
  tabs = DEFAULT_TABS,
  panels,
  defaultValue,
  onChange,
  label = "Account",
  disabled = false,
  loading = false,
  error,
}: VerticalTabsProps) {
  const [current, setCurrent] = useState(defaultValue ?? tabs[0]?.id ?? "");
  const uid = useId();
  const panelId = `${uid}-panel`;
  const tabId = (id: string) => `${uid}-tab-${id}`;

  function select(id: string) {
    setCurrent(id);
    onChange?.(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = tabs.findIndex((t) => t.id === current);
    const next = nextRovingIndex(index, tabs.length, event.key, "vertical");
    if (next < 0 || next === index) return;
    event.preventDefault();
    const tab = tabs[next];
    if (!tab) return;
    select(tab.id);
    document.getElementById(tabId(tab.id))?.focus();
  }

  let content;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading sections…</p>;
  else if (tabs.length === 0) content = <p>No sections.</p>;
  else {
    const panel = panels?.[current] ?? tabs.find((t) => t.id === current)?.label ?? "";
    content = (
      <>
        <div role="tablist" aria-orientation="vertical" aria-label={label}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={tabId(tab.id)}
              type="button"
              role="tab"
              aria-selected={tab.id === current}
              aria-controls={panelId}
              tabIndex={tab.id === current ? 0 : -1}
              disabled={disabled}
              onClick={() => select(tab.id)}
              onKeyDown={onKeyDown}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={panelId} tabIndex={0} aria-labelledby={tabId(current)}>
          {panel}
        </div>
      </>
    );
  }

  return (
    <div
      data-vtabs-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
