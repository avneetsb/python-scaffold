import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "dropdown";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-dropdown-root] button { min-height: 44px; }",
);

export interface DropdownMenusProps {
  items?: readonly string[];
  label?: string;
  onSelect?: (item: string) => void;
}

/**
 * Index of the menu item reached from `current` for a navigation key, wrapping at both ends (WAI-ARIA menu button).
 * Home and End jump to the first and last item; any other key leaves the current index.
 */
export function menuIndex(current: number, key: string, count: number): number {
  if (count === 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowDown") return (current + 1 + count) % count;
  if (key === "ArrowUp") return (current - 1 + count) % count;
  return current;
}

/**
 * DropdownMenus: a button that opens a list of actions; choosing one reports it and closes the menu (ADR-0014).
 * Follows the WAI-ARIA menu button pattern: opening focuses the first item, ArrowDown, ArrowUp, Home and End move
 * between items, and Escape or a choice returns focus to the trigger.
 */
export function DropdownMenus({
  items = ["Rename", "Duplicate", "Delete"],
  label = "Actions",
  onSelect,
}: DropdownMenusProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  const menuId = `${uid}-menu`;

  // Focus the first item when the menu opens; return focus to the trigger when it closes.
  useEffect(() => {
    if (open) {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    }
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(item: string) {
    onSelect?.(item);
    close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (!open || !menuRef.current) return;
    const nodes = Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const current = nodes.indexOf(document.activeElement as HTMLElement);
    const next = menuIndex(current, event.key, nodes.length);
    if (next !== current && next >= 0) {
      event.preventDefault();
      nodes[next]?.focus();
    }
  }

  return (
    <div data-dropdown-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div onKeyDown={onKeyDown}>
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((o) => !o)}
        >
          {label}
        </button>
        {open ? (
          <ul id={menuId} ref={menuRef} role="menu" aria-label={label}>
            {items.map((item) => (
              <li key={item} role="none">
                <button type="button" role="menuitem" onClick={() => choose(item)}>
                  {item}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
