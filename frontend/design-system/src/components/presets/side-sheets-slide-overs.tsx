import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export interface SideSheetsSlideOversProps {
  title?: string;
  side?: "left" | "right";
  children?: React.ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * SideSheetsSlideOvers: a panel that slides in from one side over the page; Escape closes it (ADR-0014).
 * Focus moves into the panel when it opens and returns to its trigger when it closes (WAI-ARIA dialog pattern).
 */
export function SideSheetsSlideOvers({
  title = "Details",
  side = "right",
  children = "Sheet content",
  defaultOpen = false,
  onOpenChange,
}: SideSheetsSlideOversProps) {
  const [open, setOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (open) {
      panelRef.current?.querySelector<HTMLElement>("button")?.focus();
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
        <aside
          ref={panelRef}
          role="dialog"
          aria-label={title}
          aria-modal="true"
          data-side={side}
          onKeyDown={onKeyDown}
        >
          <button type="button" aria-label="Close" onClick={() => set(false)}>
            ×
          </button>
          {children}
        </aside>
      ) : null}
    </div>
  );
}
