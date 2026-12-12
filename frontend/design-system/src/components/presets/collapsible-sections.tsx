import { useState } from "react";

export interface CollapsibleSectionsProps {
  title?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
}

/** CollapsibleSections: a titled block that hides its content; the open state is reported (ADR-0014). */
export function CollapsibleSections({
  title = "Section",
  children = "Section content",
  defaultOpen = false,
  onToggle,
}: CollapsibleSectionsProps) {
  const [open, setOpen] = useState(defaultOpen);

  function toggle() {
    const next = !open;
    setOpen(next);
    onToggle?.(next);
  }

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={toggle}>
        {title}
      </button>
      {open ? <div role="region">{children}</div> : null}
    </div>
  );
}
