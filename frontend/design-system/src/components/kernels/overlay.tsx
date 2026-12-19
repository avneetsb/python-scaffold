import { useEffect, useRef, type ReactNode } from "react";

/**
 * Overlay kernel: a modal dialog on the native `<dialog>` element, with a
 * focus trap, focus return to the opener, and Escape to close.
 *
 * Pure helpers (`nextFocusIndex`, `FOCUSABLE_SELECTOR`) carry the wrap-around
 * logic so it is tested without a browser. The component falls back to the
 * `open` attribute where `showModal` is unavailable (jsdom, old engines), so it
 * still renders and closes; the inert background comes from `showModal` in
 * real engines. No runtime dependency.
 */

export const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Next index in a focus cycle of length `count`. `current` is the index of
 * the focused element (or -1 when nothing inside has focus). Wraps from the
 * last element to the first so focus never leaves the dialog. Pure.
 */
export function nextFocusIndex(current: number, count: number): number {
  if (count <= 0) return -1;
  if (current < 0 || current >= count) return 0;
  return current === count - 1 ? 0 : current + 1;
}

/** Previous index in a focus cycle; wraps from the first element to the last. Pure. */
export function previousFocusIndex(current: number, count: number): number {
  if (count <= 0) return -1;
  if (current < 0 || current >= count) return count - 1;
  return current === 0 ? count - 1 : current - 1;
}

export interface OverlayProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}

/** Modal dialog with focus trap, Escape to close, and focus return to the opener. */
export function Overlay({ open, onClose, label, children }: OverlayProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      opener.current = (document.activeElement as HTMLElement | null) ?? null;
      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      const first = dialog.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      first?.focus();
    } else {
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      else dialog.removeAttribute("open");
      opener.current?.focus();
    }
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const dialog = ref.current;
    if (!dialog) return;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey
      ? previousFocusIndex(idx, items.length)
      : nextFocusIndex(idx, items.length);
    if (next >= 0) {
      e.preventDefault();
      items[next]?.focus();
    }
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
