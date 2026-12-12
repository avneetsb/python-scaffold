import { useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "split-button";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-split-root] button { padding-inline: 16px; }",
);

/**
 * SplitButtons (research split-buttons.md): a primary action and a menu half. Each half is its
 * own button with its own name (Auric Artisan). Both halves are at least 44 CSS pixels high
 * (WCAG 2.5.5). The menu holds the related actions; Escape closes it (APG menu button).
 * With no alternatives the menu half is not shown. Up to five options are recommended (Maersk).
 */
export const SPLIT_MENU_RECOMMENDED_MAX = 5;

export interface SplitButtonsProps {
  primary?: string;
  options?: readonly string[];
  onChoose?: (choice: string) => void;
}

export function SplitButtons({
  primary = "Publish",
  options = ["Schedule", "Save draft"],
  onChoose,
}: SplitButtonsProps) {
  const [open, setOpen] = useState(false);
  const target = { minHeight: "44px", minWidth: "44px" } as const;

  function choose(choice: string) {
    onChoose?.(choice);
    setOpen(false);
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div data-split-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <button type="button" style={target} onClick={() => choose(primary)}>
        {primary}
      </button>
      {options.length > 0 ? (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`More ${primary.toLowerCase()} options`}
          style={target}
          onClick={() => setOpen((o) => !o)}
        >
          ▾
        </button>
      ) : null}
      {open && options.length > 0 ? (
        <ul role="menu" onKeyDown={onMenuKeyDown}>
          {options.map((option) => (
            <li key={option} role="none">
              <button type="button" role="menuitem" style={target} onClick={() => choose(option)}>
                {option}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {options.length > SPLIT_MENU_RECOMMENDED_MAX ? (
        <p role="note">
          More than {SPLIT_MENU_RECOMMENDED_MAX} menu items: consider another component.
        </p>
      ) : null}
    </div>
  );
}
