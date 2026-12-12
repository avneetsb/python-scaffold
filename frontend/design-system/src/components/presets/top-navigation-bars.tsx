import { useState } from "react";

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
  );
}
