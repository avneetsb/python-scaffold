import { useId, useState, type KeyboardEvent } from "react";

export interface HorizontalTabsProps {
  tabs?: ReadonlyArray<{ id: string; label: string }>;
  defaultValue?: string;
  value?: string;
  onChange?: (id: string) => void;
  label?: string;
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
 * HorizontalTabs: one visible panel at a time; arrow keys move the selection and wrap (ADR-0014).
 * Each tab controls the panel through aria-controls, and the panel is labelled by the selected tab
 * (WAI-ARIA Tabs pattern), so assistive technology can announce which section is shown.
 */
export function HorizontalTabs({
  tabs = DEFAULT_TABS,
  defaultValue,
  value,
  onChange,
  label = "Sections",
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
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const next = tabs[stepIndex(index, event.key === "ArrowRight" ? 1 : -1, tabs.length)];
      if (next) select(next.id);
    }
  }

  return (
    <div>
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
            onClick={() => select(tab.id)}
            onKeyDown={onKeyDown}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={tabId(current)} data-active-tab={current}>
        {tabs.find((t) => t.id === current)?.label ?? ""}
      </div>
    </div>
  );
}
