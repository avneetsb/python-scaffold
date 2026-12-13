import { useId, useRef, useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "hamburger";
const CONTAINER_CSS = [
  "[data-hamburger-root] button { min-height: 44px; min-width: 44px; }",
  "[data-hamburger-root] li { padding-block: 0; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-hamburger-root] button { padding-inline: 12px; } [data-hamburger-root] li { padding-block: 4px; }",
  ),
].join("\n");

export interface HamburgerMenusProps {
  items?: readonly string[];
  onToggle?: (open: boolean) => void;
  onSelect?: (item: string) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * HamburgerMenus: a disclosure button that shows or hides a list of links (APG disclosure pattern).
 * Escape closes the list and returns focus to the button; choosing a link closes it.
 */
export function HamburgerMenus({
  items = ["Home", "About", "Contact"],
  onToggle,
  onSelect,
  disabled = false,
  loading = false,
  error,
}: HamburgerMenusProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  function set(next: boolean) {
    setOpen(next);
    onToggle?.(next);
  }

  function choose(item: string) {
    onSelect?.(item);
    set(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      set(false);
      buttonRef.current?.focus();
    }
  }

  let content = null;
  if (open && error) content = <p role="alert">{error}</p>;
  else if (open && loading) content = <p role="status">Loading links…</p>;
  else if (open && items.length === 0) content = <p>No links to show.</p>;
  else if (open)
    content = (
      <ul id={listId}>
        {items.map((item) => (
          <li key={item}>
            <button type="button" onClick={() => choose(item)}>
              {item}
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <nav
      aria-label="Site"
      data-hamburger-root
      onKeyDown={onKeyDown}
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => set(!open)}
      >
        <span aria-hidden="true">☰</span>
      </button>
      {content}
    </nav>
  );
}
