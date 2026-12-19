import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { FOCUSABLE_SELECTOR, nextFocusIndex, previousFocusIndex } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "sidesheets";
const CONTAINER_CSS = [
  "[data-side-sheets-root] button { min-height: 44px; min-width: 44px; }",
  "[data-side-sheets-root] [data-side-sheets-panel] { position: fixed; top: 0; bottom: 0; inset-inline-start: 0; width: 100%; max-width: 100%; overflow-y: auto; padding: var(--ds-space-4); background: var(--ds-surface); color: var(--ds-text); border-inline-end: 1px solid var(--ds-border); box-shadow: var(--ds-shadow-lg); z-index: 50; }",
  "[data-side-sheets-root] [data-side-sheets-panel][data-side='right'] { inset-inline-start: auto; inset-inline-end: 0; border-inline-end: 0; border-inline-start: 1px solid var(--ds-border); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-side-sheets-root] [data-side-sheets-panel] { width: 24rem; }",
  ),
].join("\n");

export interface SideSheetsSlideOversProps {
  title?: string;
  side?: "left" | "right";
  children?: ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * SideSheetsSlideOvers: a panel that slides in from one side over the page; Escape and the Close control dismiss it
 * (ADR-0014). Focus moves to the Close control when the panel opens, Tab cycles inside the panel, and focus returns to
 * the trigger when it closes (WAI-ARIA dialog pattern).
 */
export function SideSheetsSlideOvers({
  title = "Details",
  side = "right",
  children = "Sheet content",
  defaultOpen = false,
  onOpenChange,
  loading = false,
  error,
  disabled = false,
}: SideSheetsSlideOversProps) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }, [open]);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      set(false);
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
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
      data-side-sheets-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={open ? `${uid}-panel` : undefined}
        onClick={() => set(!open)}
      >
        {title}
      </button>
      {open ? (
        <aside
          ref={panelRef}
          id={`${uid}-panel`}
          role="dialog"
          aria-label={title}
          aria-modal="true"
          tabIndex={-1}
          data-side={side}
          data-side-sheets-panel
          onKeyDown={onKeyDown}
        >
          <button type="button" aria-label="Close" onClick={() => set(false)}>
            ×
          </button>
          {body}
        </aside>
      ) : null}
    </div>
  );
}
