import { useState } from "react";

export interface NavigationDrawersProps {
  items?: readonly string[];
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** NavigationDrawers: a panel that slides in for navigation; the open state is reported and Escape closes it; with no destinations it says so (ADR-0014). */
export function NavigationDrawers({
  items = ["Overview", "Reports", "Billing"],
  defaultOpen = false,
  onOpenChange,
}: NavigationDrawersProps) {
  const [open, setOpen] = useState(defaultOpen);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
  }

  return (
    <div onKeyDown={(e) => (e.key === "Escape" ? set(false) : undefined)}>
      <button type="button" aria-expanded={open} onClick={() => set(!open)}>
        {open ? "Close navigation" : "Open navigation"}
      </button>
      <aside role="navigation" aria-label="Drawer" hidden={!open} data-open={open}>
        {items.length === 0 ? (
          <p>No destinations.</p>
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
