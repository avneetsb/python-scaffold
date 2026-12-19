import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "bottomnav";
const CONTAINER_CSS = [
  "[data-bottom-nav-root] button { min-height: 44px; min-width: 44px; padding-inline: 8px; }",
  "[data-bottom-nav-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-bottom-nav-root] [data-bottom-nav-list] { display: flex; justify-content: space-around; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-bottom-nav-root] [data-bottom-nav-list] { justify-content: center; gap: 16px; }",
  ),
].join("\n");

export interface BottomNavigationBarsProps {
  items?: ReadonlyArray<{ id: string; label: string }>;
  defaultActive?: string;
  onNavigate?: (id: string) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

const DEFAULT_ITEMS = [
  { id: "feed", label: "Feed" },
  { id: "search", label: "Search" },
  { id: "profile", label: "Profile" },
];

/**
 * BottomNavigationBars: a labelled navigation landmark of destinations fixed to the foot of a small screen.
 * Each destination is a native button in Tab order; the active one carries aria-current="page" and,
 * for the existing tranche-4 contract, aria-pressed.
 */
export function BottomNavigationBars({
  items = DEFAULT_ITEMS,
  defaultActive,
  onNavigate,
  label = "Tabs",
  disabled = false,
  loading = false,
  error,
}: BottomNavigationBarsProps) {
  const [active, setActive] = useState(defaultActive ?? items[0]?.id ?? "");

  function go(id: string) {
    setActive(id);
    onNavigate?.(id);
  }

  let content;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading destinations…</p>;
  else if (items.length === 0) content = <p>No destinations.</p>;
  else
    content = (
      <nav aria-label={label}>
        <div data-bottom-nav-list>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              aria-pressed={item.id === active}
              aria-current={item.id === active ? "page" : undefined}
              style={{
                color: item.id === active ? "var(--ds-color-brand-600)" : "var(--ds-text)",
                fontWeight: item.id === active ? 600 : 400,
              }}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    );

  return (
    <div
      data-bottom-nav-root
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
