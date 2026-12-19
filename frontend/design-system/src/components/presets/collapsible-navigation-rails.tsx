import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "rail";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-rail-root] button { min-height: 44px; min-width: 44px; }",
);

export interface CollapsibleNavigationRailsProps {
  items?: ReadonlyArray<{ id: string; label: string; icon: string }>;
  defaultCollapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
}

const DEFAULT_ITEMS = [
  { id: "home", label: "Home", icon: "⌂" },
  { id: "search", label: "Search", icon: "⌕" },
  { id: "saved", label: "Saved", icon: "★" },
];

/** CollapsibleNavigationRails: a narrow rail of icons that expands to show labels; the state is reported (ADR-0014). */
export function CollapsibleNavigationRails({
  items = DEFAULT_ITEMS,
  defaultCollapsed = true,
  onToggle,
}: CollapsibleNavigationRailsProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    onToggle?.(next);
  }

  return (
    <div data-rail-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <nav aria-label="Rail" data-collapsed={collapsed}>
        <button type="button" aria-expanded={!collapsed} onClick={toggle}>
          {collapsed ? "Expand" : "Collapse"}
        </button>
        {items.length === 0 ? <p>No destinations.</p> : null}
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <span aria-hidden="true">{item.icon}</span>
              {collapsed ? (
                <span className="ds-sr-only">{item.label}</span>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
