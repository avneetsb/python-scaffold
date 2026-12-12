import { useId, useState, type KeyboardEvent } from "react";

export interface ConfirmationDialogsProps {
  question?: string;
  confirmLabel?: string;
  onResult?: (confirmed: boolean) => void;
}

/**
 * ConfirmationDialogs: asks before a destructive step; the answer is reported as true or false and the dialog closes (ADR-0014).
 * It is an alertdialog named by its question. Focus starts on Cancel, the safe choice, and Escape cancels.
 */
export function ConfirmationDialogs({
  question = "Delete this item?",
  confirmLabel = "Delete",
  onResult,
}: ConfirmationDialogsProps) {
  const [open, setOpen] = useState(false);
  const uid = useId();

  function answer(confirmed: boolean) {
    onResult?.(confirmed);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") answer(false);
  }

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Start
      </button>
      {open ? (
        <div
          role="alertdialog"
          aria-labelledby={`${uid}-question`}
          aria-modal="true"
          onKeyDown={onKeyDown}
        >
          <p id={`${uid}-question`}>{question}</p>
          <button type="button" onClick={() => answer(true)}>
            {confirmLabel}
          </button>
          <button type="button" autoFocus onClick={() => answer(false)}>
            Cancel
          </button>
        </div>
      ) : null}
    </div>
  );
}
