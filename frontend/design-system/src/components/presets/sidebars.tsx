import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "sidebar";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-sidebar-root] button { min-height: 44px; }",
);

export interface SidebarsProps {
  items?: readonly string[];
  defaultCollapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
  label?: string;
}

/** Sidebars: a navigation rail that collapses to its toggle; collapsed state is reported; an expanded rail with no items says so (ADR-0014). */
export function Sidebars({
  items = ["Dashboard", "Projects", "Settings"],
  defaultCollapsed = false,
  onToggle,
  label = "Main",
}: SidebarsProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    onToggle?.(next);
  }

  return (
    <div data-sidebar-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <aside aria-label={label} data-collapsed={collapsed}>
        <button type="button" aria-expanded={!collapsed} onClick={toggle}>
          {collapsed ? "Expand" : "Collapse"}
        </button>
        {collapsed ? null : items.length === 0 ? (
          <p>No pages in this section.</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
