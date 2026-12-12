import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "topnav";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-topnav-root] button { min-height: 44px; }",
);

export interface TopNavigationBarsProps {
  items?: ReadonlyArray<{ id: string; label: string }>;
  defaultActive?: string;
  onNavigate?: (id: string) => void;
  label?: string;
}

const DEFAULT_ITEMS = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "reports", label: "Reports" },
];

/** TopNavigationBars: the primary links across the top; the current section is marked and choosing one reports it; with no links it says so. */
export function TopNavigationBars({
  items = DEFAULT_ITEMS,
  defaultActive,
  onNavigate,
  label = "Primary",
}: TopNavigationBarsProps) {
  const [active, setActive] = useState(defaultActive ?? items[0]?.id ?? "");

  function go(id: string) {
    setActive(id);
    onNavigate?.(id);
  }

  if (items.length === 0) return <p aria-label={label}>No sections to show.</p>;

  return (
    <div data-topnav-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <nav aria-label={label}>
        <ul className="ds-flex ds-gap-4">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === active ? "page" : undefined}
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
