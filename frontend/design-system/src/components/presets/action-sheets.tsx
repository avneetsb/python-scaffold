import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { FOCUSABLE_SELECTOR, nextFocusIndex, previousFocusIndex } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "actionsheets";
const CONTAINER_CSS = [
  "[data-action-sheets-root] button { min-height: 44px; min-width: 44px; }",
  "[data-action-sheets-root] [data-action-sheets-panel] { position: fixed; bottom: 0; inset-inline: 0; max-height: 80%; overflow-y: auto; padding: var(--ds-space-3); background: var(--ds-surface); color: var(--ds-text); border-top: 1px solid var(--ds-border); border-start-start-radius: var(--ds-radius-lg); border-start-end-radius: var(--ds-radius-lg); box-shadow: var(--ds-shadow-lg); z-index: 50; }",
  "[data-action-sheets-root] [data-action-sheets-panel] ul { list-style: none; margin: 0; padding: 0; }",
  "[data-action-sheets-root] [data-action-sheets-panel] li button { width: 100%; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-action-sheets-root] [data-action-sheets-panel] { inset-inline: auto; left: 50%; transform: translateX(-50%); width: 24rem; bottom: var(--ds-space-4); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-lg); }",
  ),
].join("\n");

export interface ActionSheetsProps {
  title?: string;
  actions?: readonly string[];
  onChoose?: (action: string | null) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * ActionSheets: a short list of choices over the page; choosing one reports it, and Cancel or Escape reports null (ADR-0014).
 * Focus moves to the first choice when the sheet opens and returns to its trigger when it closes (WAI-ARIA dialog pattern).
 * With no actions the sheet says so and still offers Cancel.
 */
export function ActionSheets({
  title = "Share",
  actions = ["Copy link", "Email", "Message"],
  onChoose,
  loading = false,
  error,
  disabled = false,
}: ActionSheetsProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const sheetId = `${uid}-sheet`;

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }, [open]);

  function choose(action: string | null) {
    onChoose?.(action);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      choose(null);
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

  return (
    <div
      data-action-sheets-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? sheetId : undefined}
        onClick={() => setOpen(true)}
      >
        {title}
      </button>
      {open ? (
        <div
          id={sheetId}
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          data-action-sheets-panel
          onKeyDown={onKeyDown}
        >
          {error ? <p role="alert">{error}</p> : null}
          {loading ? <p role="status">Loading actions…</p> : null}
          {!error && !loading && actions.length === 0 ? <p>No actions available.</p> : null}
          {!error && !loading && actions.length > 0 ? (
            <ul>
              {actions.map((action) => (
                <li key={action}>
                  <button type="button" onClick={() => choose(action)}>
                    {action}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <button type="button" onClick={() => choose(null)}>
            Cancel
          </button>
        </div>
      ) : null}
    </div>
  );
}
