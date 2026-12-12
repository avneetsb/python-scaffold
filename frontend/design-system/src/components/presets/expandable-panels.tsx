import { useState } from "react";

export interface ExpandablePanelsProps {
  title?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
}

/** ExpandablePanels: a titled panel whose body opens and closes; the state is reported (ADR-0014). */
export function ExpandablePanels({
  title = "Advanced options",
  children = "Panel body",
  defaultOpen = false,
  onToggle,
}: ExpandablePanelsProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          const next = !open;
          setOpen(next);
          onToggle?.(next);
        }}
      >
        {title}
      </button>
      {open ? <div role="region">{children}</div> : null}
    </section>
  );
}
