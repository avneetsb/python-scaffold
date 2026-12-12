import { useState, type KeyboardEvent } from "react";

export interface PopoversProps {
  trigger?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Popovers: a small panel attached to a trigger; Escape closes it and the trigger toggles it (ADR-0014). */
export function Popovers({
  trigger = "Show details",
  children = "Popover content",
  defaultOpen = false,
  onOpenChange,
}: PopoversProps) {
  const [open, setOpen] = useState(defaultOpen);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") set(false);
  }

  return (
    <div onKeyDown={onKeyDown}>
      <button type="button" aria-expanded={open} onClick={() => set(!open)}>
        {trigger}
      </button>
      {open ? (
        <div role="dialog" aria-label={trigger}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
