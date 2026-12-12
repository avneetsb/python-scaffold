import { useState } from "react";

export interface BottomNavigationBarsProps {
  items?: ReadonlyArray<{ id: string; label: string }>;
  defaultActive?: string;
  onNavigate?: (id: string) => void;
  label?: string;
}

const DEFAULT_ITEMS = [
  { id: "feed", label: "Feed" },
  { id: "search", label: "Search" },
  { id: "profile", label: "Profile" },
];

/** BottomNavigationBars: a compact bar of destinations for small screens; the active destination is marked; with no destinations it says so (ADR-0014). */
export function BottomNavigationBars({
  items = DEFAULT_ITEMS,
  defaultActive,
  onNavigate,
  label = "Tabs",
}: BottomNavigationBarsProps) {
  const [active, setActive] = useState(defaultActive ?? items[0]?.id ?? "");

  function go(id: string) {
    setActive(id);
    onNavigate?.(id);
  }

  if (items.length === 0) return <p aria-label={label}>No destinations.</p>;

  return (
    <nav aria-label={label} className="ds-flex ds-justify-around">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === active}
          onClick={() => go(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
