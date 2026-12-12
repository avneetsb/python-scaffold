import { useId, useState, type KeyboardEvent } from "react";

export interface DialogBoxesProps {
  title?: string;
  message?: string;
  onAnswer?: (confirmed: boolean) => void;
}

/**
 * DialogBoxes: a short question with an explicit yes or no; the answer is reported and the box closes (ADR-0014).
 * The dialog is named by its heading and described by its message (WAI-ARIA Dialog pattern). Escape cancels,
 * reporting a "no" answer, so keyboard users can always leave without saving.
 */
export function DialogBoxes({
  title = "Save changes?",
  message = "Your edits are not saved yet.",
  onAnswer,
}: DialogBoxesProps) {
  const [open, setOpen] = useState(true);
  const uid = useId();
  if (!open) return null;
  function answer(confirmed: boolean) {
    setOpen(false);
    onAnswer?.(confirmed);
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") answer(false);
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${uid}-title`}
      aria-describedby={`${uid}-message`}
      onKeyDown={onKeyDown}
    >
      <h2 id={`${uid}-title`}>{title}</h2>
      <p id={`${uid}-message`}>{message}</p>
      <button type="button" onClick={() => answer(true)}>
        Save
      </button>
      <button type="button" onClick={() => answer(false)}>
        Discard
      </button>
    </div>
  );
}
