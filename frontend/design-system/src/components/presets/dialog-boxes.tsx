import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { FOCUSABLE_SELECTOR, nextFocusIndex, previousFocusIndex } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "dialogboxes";
const CONTAINER_CSS = [
  "[data-dialog-boxes-root] button { min-height: 44px; min-width: 44px; }",
  "[data-dialog-boxes-root] [data-dialog-boxes-dialog] { padding: var(--ds-space-4); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-lg); box-shadow: var(--ds-shadow-lg); }",
  "[data-dialog-boxes-root] [data-dialog-boxes-actions] { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-dialog-boxes-root] [data-dialog-boxes-actions] { justify-content: flex-end; }",
  ),
].join("\n");

export interface DialogBoxesProps {
  title?: string;
  message?: string | null;
  onAnswer?: (confirmed: boolean) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * DialogBoxes: a short question with an explicit yes or no; the answer is reported and the box closes (ADR-0014).
 * The dialog is named by its heading and described by its message (WAI-ARIA Dialog pattern). Focus starts on the
 * first button, and Escape cancels, reporting a "no" answer, so keyboard users can always leave without saving.
 */
export function DialogBoxes({
  title = "Save changes?",
  message = "Your edits are not saved yet.",
  onAnswer,
  loading = false,
  error,
  disabled = false,
}: DialogBoxesProps) {
  const [open, setOpen] = useState(true);
  const uid = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }, []);

  if (!open) return null;

  function answer(confirmed: boolean) {
    setOpen(false);
    onAnswer?.(confirmed);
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

  const actionsDisabled = disabled || loading;

  return (
    <div
      data-dialog-boxes-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        aria-describedby={message ? `${uid}-message` : undefined}
        data-dialog-boxes-dialog
        onKeyDown={onKeyDown}
      >
        <h2 id={`${uid}-title`}>{title}</h2>
        {error ? <p role="alert">{error}</p> : null}
        {loading ? <p role="status">Saving…</p> : null}
        {message ? <p id={`${uid}-message`}>{message}</p> : null}
        <div data-dialog-boxes-actions>
          <button type="button" disabled={actionsDisabled} onClick={() => answer(true)}>
            Save
          </button>
          <button type="button" disabled={actionsDisabled} onClick={() => answer(false)}>
            Discard
          </button>
        </div>
      </div>
    </div>
  );
}
