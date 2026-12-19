import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { FOCUSABLE_SELECTOR, nextFocusIndex, previousFocusIndex } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "bottomsheets";
const CONTAINER_CSS = [
  "[data-bottom-sheets-root] button { min-height: 44px; min-width: 44px; }",
  "[data-bottom-sheets-root] [data-bottom-sheets-panel] { position: fixed; bottom: 0; inset-inline: 0; max-height: 80%; overflow-y: auto; padding: var(--ds-space-4); background: var(--ds-surface); color: var(--ds-text); border-top: 1px solid var(--ds-border); border-start-start-radius: var(--ds-radius-lg); border-start-end-radius: var(--ds-radius-lg); box-shadow: var(--ds-shadow-lg); z-index: 50; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-bottom-sheets-root] [data-bottom-sheets-panel] { inset-inline: auto; left: 50%; transform: translateX(-50%); width: 32rem; border-radius: var(--ds-radius-lg); border: 1px solid var(--ds-border); bottom: var(--ds-space-4); }",
  ),
].join("\n");

export interface BottomSheetsProps {
  title?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * BottomSheets: a panel that rises from the bottom edge; Escape and the Close control dismiss it (ADR-0014).
 * Focus moves to the Close control when the sheet opens, Tab cycles inside it, and focus returns to its trigger
 * when it closes (WAI-ARIA dialog pattern). From md the sheet is a centered card at the bottom.
 */
export function BottomSheets({
  title = "Options",
  children = "Sheet content",
  defaultOpen = false,
  onOpenChange,
  loading = false,
  error,
  disabled = false,
}: BottomSheetsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }, [open]);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      set(false);
      return;
    }
    if (event.key !== "Tab" || !sheetRef.current) return;
    const items = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey
      ? previousFocusIndex(index, items.length)
      : nextFocusIndex(index, items.length);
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
    <div
      data-bottom-sheets-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={open ? `${uid}-sheet` : undefined}
        onClick={() => set(!open)}
      >
        {title}
      </button>
      {open ? (
        <div
          ref={sheetRef}
          id={`${uid}-sheet`}
          role="dialog"
          aria-label={title}
          aria-modal="true"
          tabIndex={-1}
          data-edge="bottom"
          data-bottom-sheets-panel
          onKeyDown={onKeyDown}
        >
          <button type="button" aria-label="Close" onClick={() => set(false)}>
            ×
          </button>
          {body}
        </div>
      ) : null}
    </div>
  );
}
