import { fireEvent } from "@testing-library/react";

/**
 * Keyboard and ARIA test helpers per the APG patterns (test-only; no runtime
 * dependency). They press key sequences through the DOM and read the ARIA
 * state the APG contract names: aria-activedescendant on the focused container,
 * aria-selected on options. Used by kernel tests so each behaviour is asserted
 * the way assistive technology reads it.
 */

/** Press keys in order on an element. Each key is a KeyboardEvent `key` value. */
export function pressKeys(target: HTMLElement, keys: readonly string[]): void {
  for (const key of keys) fireEvent.keyDown(target, { key });
}

/** The text of the option the container currently announces via aria-activedescendant, or null. */
export function activeOptionText(container: HTMLElement): string | null {
  const id = container.getAttribute("aria-activedescendant");
  if (!id) return null;
  return document.getElementById(id)?.textContent ?? null;
}

/** Labels of options whose aria-selected is "true", in document order. */
export function selectedOptionLabels(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[role='option'][aria-selected='true']")).map(
    (el) => el.textContent ?? "",
  );
}
