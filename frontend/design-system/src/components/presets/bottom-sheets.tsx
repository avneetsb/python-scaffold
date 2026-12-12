import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export interface BottomSheetsProps {
  title?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * BottomSheets: a panel that rises from the bottom edge; Escape and the close control dismiss it (ADR-0014).
 * Focus moves into the sheet when it opens and returns to its trigger when it closes (WAI-ARIA dialog pattern).
 */
export function BottomSheets({
  title = "Options",
  children = "Sheet content",
  defaultOpen = false,
  onOpenChange,
}: BottomSheetsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      sheetRef.current?.querySelector<HTMLElement>("button")?.focus();
    }
  }, [open]);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") set(false);
  }

  return (
    <div>
      <button ref={triggerRef} type="button" aria-expanded={open} onClick={() => set(!open)}>
        {title}
      </button>
      {open ? (
        <div
          ref={sheetRef}
          role="dialog"
          aria-label={title}
          aria-modal="true"
          data-edge="bottom"
          onKeyDown={onKeyDown}
        >
          <button type="button" aria-label="Close" onClick={() => set(false)}>
            ×
          </button>
          {children}
        </div>
      ) : null}
    </div>
  );
}
