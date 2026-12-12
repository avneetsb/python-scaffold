import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export interface ActionSheetsProps {
  title?: string;
  actions?: readonly string[];
  onChoose?: (action: string | null) => void;
}

/**
 * ActionSheets: a short list of choices over the page; choosing one reports it, and Cancel or Escape reports null (ADR-0014).
 * Focus moves to the first choice when the sheet opens and returns to its trigger when it closes (WAI-ARIA dialog pattern).
 */
export function ActionSheets({
  title = "Share",
  actions = ["Copy link", "Email", "Message"],
  onChoose,
}: ActionSheetsProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const sheetId = `${uid}-sheet`;

  useEffect(() => {
    if (open) {
      sheetRef.current?.querySelector<HTMLElement>("button")?.focus();
    }
  }, [open]);

  function choose(action: string | null) {
    onChoose?.(action);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") choose(null);
  }

  return (
    <div>
      <button
        ref={triggerRef}
        type="button"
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
          onKeyDown={onKeyDown}
        >
          <ul>
            {actions.map((action) => (
              <li key={action}>
                <button type="button" onClick={() => choose(action)}>
                  {action}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => choose(null)}>
            Cancel
          </button>
        </div>
      ) : null}
    </div>
  );
}
