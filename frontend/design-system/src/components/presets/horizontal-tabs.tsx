import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { nextRovingIndex } from "../kernels/roving";

const CONTAINER_NAME = "htabs";
const CONTAINER_CSS = [
  "[data-htabs-root] [role=tab] { min-height: 44px; min-width: 44px; }",
  "[data-htabs-root] [role=tab]:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-htabs-root] [role=tab] { padding-inline: 16px; } [data-htabs-root] [role=tabpanel] { padding-block: 16px; }",
  ),
].join("\n");

export interface HorizontalTabsProps {
  tabs?: ReadonlyArray<{ id: string; label: string }>;
  panels?: Readonly<Record<string, ReactNode>>;
  defaultValue?: string;
  value?: string;
  onChange?: (id: string) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

const DEFAULT_TABS = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "settings", label: "Settings" },
];

/** Index of the tab reached by stepping from `from` by `delta`, wrapping at both ends. */
export function stepIndex(from: number, delta: number, length: number): number {
  if (length === 0) return 0;
  return (((from + delta) % length) + length) % length;
}

/**
 * HorizontalTabs: one visible panel at a time, following the APG tabs pattern with automatic activation.
 * Left and Right move and select with wrap; Home and End go to the ends. Each tab controls the panel, and the
 * panel is labelled by the selected tab, so assistive technology announces which section is shown.
 */
export function HorizontalTabs({
  tabs = DEFAULT_TABS,
  panels,
  defaultValue,
  value,
  onChange,
  label = "Sections",
  disabled = false,
  loading = false,
  error,
}: HorizontalTabsProps) {
  const [internal, setInternal] = useState(defaultValue ?? tabs[0]?.id ?? "");
  const current = value ?? internal;
  const uid = useId();
  const panelId = `${uid}-panel`;
  const tabId = (id: string) => `${uid}-tab-${id}`;

  function select(id: string) {
    if (value === undefined) setInternal(id);
    onChange?.(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = tabs.findIndex((t) => t.id === current);
    const next = nextRovingIndex(index, tabs.length, event.key, "horizontal");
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
        <div role="tablist" aria-label={label} className="ds-flex ds-gap-2">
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
        <div
          role="tabpanel"
          id={panelId}
          tabIndex={0}
          aria-labelledby={tabId(current)}
          data-active-tab={current}
        >
          {panel}
        </div>
      </>
    );
  }

  return (
    <div
      data-htabs-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
