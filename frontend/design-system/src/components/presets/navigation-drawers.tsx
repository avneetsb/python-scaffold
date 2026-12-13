import { useState } from "react";
import { Overlay } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "navdrawers";
const CONTAINER_CSS = [
  "[data-nav-drawers-root] button { min-height: 44px; min-width: 44px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-nav-drawers-root] nav { padding-inline: 16px; } [data-nav-drawers-root] li { padding-block: 4px; }",
  ),
].join("\n");

export interface NavigationDrawersProps {
  items?: readonly string[];
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: string) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * NavigationDrawers: a modal panel of destinations opened from one button. Escape and selecting a
 * destination close it, and focus returns to the trigger (APG dialog pattern, overlay kernel).
 */
export function NavigationDrawers({
  items = ["Overview", "Reports", "Billing"],
  defaultOpen = false,
  onOpenChange,
  onSelect,
  disabled = false,
  loading = false,
  error,
}: NavigationDrawersProps) {
  const [open, setOpen] = useState(defaultOpen);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
  }

  function choose(item: string) {
    onSelect?.(item);
    set(false);
  }

  let content = null;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading destinations…</p>;
  else if (items.length === 0) content = <p>No destinations.</p>;
  else
    content = (
      <nav aria-label="Drawer">
        <ul>
          {items.map((item) => (
            <li key={item}>
              <button type="button" onClick={() => choose(item)}>
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    );

  return (
    <div
      data-nav-drawers-root
      onKeyDown={(e) => {
        if (e.key === "Escape" && open && !e.defaultPrevented) set(false);
      }}
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <button type="button" aria-expanded={open} disabled={disabled} onClick={() => set(!open)}>
        {open ? "Close navigation" : "Open navigation"}
      </button>
      <Overlay open={open} onClose={() => set(false)} label="Navigation drawer">
        {open ? content : null}
      </Overlay>
    </div>
  );
}
