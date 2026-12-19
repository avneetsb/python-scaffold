import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { menuIndex } from "./dropdown-menus";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "context";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-context-root] p { padding: 12px; }",
);

export interface ContextMenusProps {
  items?: readonly string[];
  onSelect?: (item: string) => void;
  label?: string;
}

/**
 * ContextMenus: opens on a secondary click on its area; choosing an item reports it and closes; Escape closes (ADR-0014).
 * The area is keyboard reachable: the context-menu key or Shift+F10 opens the menu, focus moves to the first item,
 * arrow keys move between items, and Escape or a choice returns focus to the area (WAI-ARIA menu pattern).
 */
export function ContextMenus({
  items = ["Copy", "Paste", "Delete"],
  onSelect,
  label = "Context area",
}: ContextMenusProps) {
  const [open, setOpen] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  const menuId = `${uid}-menu`;

  useEffect(() => {
    if (open) {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    }
  }, [open]);

  function close() {
    setOpen(false);
    areaRef.current?.focus();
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
    const opensByKey = event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey);
    if (!open && opensByKey) {
      event.preventDefault();
      setOpen(true);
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
    <div data-context-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div
        ref={areaRef}
        tabIndex={0}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onContextMenu={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      >
        <p>Right-click this area</p>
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
