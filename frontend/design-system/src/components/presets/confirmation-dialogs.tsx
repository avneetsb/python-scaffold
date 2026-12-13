import { useId, useRef, useState, type KeyboardEvent } from "react";

import { FOCUSABLE_SELECTOR, nextFocusIndex, previousFocusIndex } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "confirmationdialogs";
const CONTAINER_CSS = [
  "[data-confirmation-root] button { min-height: 44px; min-width: 44px; }",
  "[data-confirmation-root] [data-confirmation-dialog] { padding: var(--ds-space-4); margin-top: var(--ds-space-2); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-lg); box-shadow: var(--ds-shadow-lg); }",
  "[data-confirmation-root] [data-confirmation-actions] { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-confirmation-root] [data-confirmation-actions] { justify-content: flex-end; }",
  ),
].join("\n");

export interface ConfirmationDialogsProps {
  question?: string;
  confirmLabel?: string;
  onResult?: (confirmed: boolean) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * ConfirmationDialogs: asks before a destructive step; the answer is reported as true or false and the dialog closes (ADR-0014).
 * It is an alertdialog named by its question. Focus starts on Cancel, the safe choice; Escape cancels and focus returns
 * to the trigger. An empty question is replaced by a fixed prompt so the dialog is never unnamed.
 */
export function ConfirmationDialogs({
  question = "Delete this item?",
  confirmLabel = "Delete",
  onResult,
  loading = false,
  error,
  disabled = false,
}: ConfirmationDialogsProps) {
  const [open, setOpen] = useState(false);
  const uid = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  function answer(confirmed: boolean) {
    onResult?.(confirmed);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      answer(false);
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey
      ? previousFocusIndex(index, items.length)
      : nextFocusIndex(index, items.length);
    if (next >= 0) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  const prompt = question.trim() === "" ? "Nothing to confirm." : question;

  return (
    <div
      data-confirmation-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button ref={triggerRef} type="button" disabled={disabled} onClick={() => setOpen(true)}>
        Start
      </button>
      {open ? (
        <div
          ref={dialogRef}
          role="alertdialog"
          aria-labelledby={`${uid}-question`}
          aria-modal="true"
          data-confirmation-dialog
          onKeyDown={onKeyDown}
        >
          <p id={`${uid}-question`}>{prompt}</p>
          {error ? <p role="alert">{error}</p> : null}
          {loading ? <p role="status">Working…</p> : null}
          <div data-confirmation-actions>
            <button type="button" disabled={loading} onClick={() => answer(true)}>
              {confirmLabel}
            </button>
            <button type="button" autoFocus onClick={() => answer(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
