import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import {
  FOCUSABLE_SELECTOR,
  nextFocusIndex as nextIndex,
  previousFocusIndex,
} from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "modals";
const CONTAINER_CSS = [
  "[data-modals-root] button { min-height: 44px; min-width: 44px; }",
  "[data-modals-root] [data-modals-dialog] { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: calc(100% - 2 * var(--ds-space-4)); max-height: calc(100% - 2 * var(--ds-space-4)); overflow-y: auto; padding: var(--ds-space-4); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-lg); box-shadow: var(--ds-shadow-lg); z-index: 50; }",
  "[data-modals-root] [data-modals-header] { display: flex; align-items: center; justify-content: space-between; gap: var(--ds-space-2); }",
  containerRule(CONTAINER_NAME, "md", "[data-modals-root] [data-modals-dialog] { width: 32rem; }"),
].join("\n");

export interface ModalsProps {
  title?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * Keyboard focus cycle for a dialog: Tab moves forward and Shift+Tab backward, wrapping at both ends
 * so focus never leaves the dialog while it is open (WAI-ARIA Dialog (Modal) pattern). Delegates to
 * the overlay kernel's cycle helpers.
 */
export function nextFocusIndex(current: number, count: number, backwards: boolean): number {
  return backwards ? previousFocusIndex(current, count) : nextIndex(current, count);
}

/**
 * Modals: a dialog that blocks the page until dismissed; Escape and the Close button dismiss it, and focus
 * returns to the trigger (ADR-0014). The header Close button is the first focusable element, so it takes focus
 * when the dialog opens.
 */
export function Modals({
  title = "Dialog",
  children = "Dialog content",
  defaultOpen = false,
  onOpenChange,
  loading = false,
  error,
  disabled = false,
}: ModalsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const first = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    (first ?? dialogRef.current)?.focus();
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      set(false);
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = nextFocusIndex(index, items.length, event.shiftKey);
    if (next >= 0) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  let body: ReactNode;
  if (error) body = <p role="alert">{error}</p>;
  else if (loading) body = <p role="status">Loading…</p>;
  else if (children === null || children === false || children === "")
    body = <p>Nothing to show yet.</p>;
  else body = children;

  return (
    <div data-modals-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <button ref={triggerRef} type="button" disabled={disabled} onClick={() => set(true)}>
        Open {title}
      </button>
      {open ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          data-modals-dialog
          onKeyDown={onKeyDown}
        >
          <div data-modals-header>
            <h2>{title}</h2>
            <button type="button" onClick={() => set(false)}>
              Close
            </button>
          </div>
          {body}
        </div>
      ) : null}
    </div>
  );
}
