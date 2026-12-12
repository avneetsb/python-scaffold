import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export interface ModalsProps {
  title?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Keyboard focus cycle for a dialog: Tab moves forward and Shift+Tab backward, wrapping at both ends
 * so focus never leaves the dialog while it is open (WAI-ARIA Dialog (Modal) pattern).
 */
export function nextFocusIndex(current: number, count: number, backwards: boolean): number {
  if (count === 0) return -1;
  if (current < 0) return backwards ? count - 1 : 0;
  return backwards ? (current - 1 + count) % count : (current + 1) % count;
}

/** Modals: a dialog that blocks the page until dismissed; Escape and the close control both dismiss it (ADR-0014). */
export function Modals({
  title = "Dialog",
  children = "Dialog content",
  defaultOpen = false,
  onOpenChange,
}: ModalsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
  }

  // Move focus into the dialog when it opens, and return it to the trigger when it closes.
  useEffect(() => {
    if (open) {
      const first = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? dialogRef.current)?.focus();
    } else {
      triggerRef.current?.focus();
    }
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      set(false);
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = nextFocusIndex(index, items.length, event.shiftKey);
    if (next >= 0) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  return (
    <div>
      <button ref={triggerRef} type="button" onClick={() => set(true)}>
        Open {title}
      </button>
      {open ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          onKeyDown={onKeyDown}
        >
          <h2>{title}</h2>
          {children}
          <button type="button" onClick={() => set(false)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}
