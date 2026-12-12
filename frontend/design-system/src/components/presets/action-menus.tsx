import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { menuIndex } from "./dropdown-menus";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "action";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-action-root] button { min-height: 44px; }",
);

export interface ActionMenusProps {
  actions?: ReadonlyArray<{ id: string; label: string; disabled?: boolean }>;
  label?: string;
  onSelect?: (id: string) => void;
}

const DEFAULT_ACTIONS = [
  { id: "edit", label: "Edit" },
  { id: "archive", label: "Archive", disabled: true },
  { id: "delete", label: "Delete" },
];

/**
 * ActionMenus: a list of actions for the current item; disabled actions cannot be chosen (ADR-0014).
 * Follows the WAI-ARIA menu button pattern: opening focuses the first enabled action, arrow keys move between
 * enabled actions (skipping disabled ones), and Escape or a choice returns focus to the trigger.
 */
export function ActionMenus({
  actions = DEFAULT_ACTIONS,
  label = "More actions",
  onSelect,
}: ActionMenusProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  const menuId = `${uid}-menu`;

  useEffect(() => {
    if (open) {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')?.focus();
    }
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(id: string) {
    onSelect?.(id);
    close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (!open || !menuRef.current) return;
    const nodes = Array.from(
      menuRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])'),
    );
    const current = nodes.indexOf(document.activeElement as HTMLButtonElement);
    const next = menuIndex(current, event.key, nodes.length);
    if (next !== current && next >= 0) {
      event.preventDefault();
      nodes[next]?.focus();
    }
  }

  return (
    <div data-action-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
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
            {actions.map((action) => (
              <li key={action.id} role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={action.disabled}
                  onClick={() => choose(action.id)}
                >
                  {action.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
