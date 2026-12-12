import { useState } from "react";

export interface HamburgerMenusProps {
  items?: readonly string[];
  onToggle?: (open: boolean) => void;
}

/** HamburgerMenus: a compact menu button that shows or hides its links; the state is reported; with no links it says so (ADR-0014). */
export function HamburgerMenus({
  items = ["Home", "About", "Contact"],
  onToggle,
}: HamburgerMenusProps) {
  const [open, setOpen] = useState(false);

  function toggle() {
    const next = !open;
    setOpen(next);
    onToggle?.(next);
  }

  return (
    <nav aria-label="Site">
      <button type="button" aria-label="Menu" aria-expanded={open} onClick={toggle}>
        ☰
      </button>
      {open && items.length === 0 ? <p>No links to show.</p> : null}
      {open && items.length > 0 ? (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </nav>
  );
}
