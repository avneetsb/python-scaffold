import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { FOCUSABLE_SELECTOR, nextFocusIndex, previousFocusIndex } from "../kernels/overlay";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "lightboxes";
const CONTAINER_CSS = [
  "[data-lightboxes-root] button { min-height: 44px; min-width: 44px; }",
  "[data-lightboxes-root] [data-lightboxes-panel] { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--ds-space-3); padding: var(--ds-space-4); background: var(--ds-surface-sunken); color: var(--ds-text); z-index: 50; }",
  "[data-lightboxes-root] [data-lightboxes-panel] img { max-width: 100%; max-height: 70%; object-fit: contain; }",
  "[data-lightboxes-root] [data-lightboxes-controls] { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); justify-content: center; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-lightboxes-root] [data-lightboxes-panel] img { max-height: 80%; }",
  ),
].join("\n");

export interface LightboxesProps {
  images?: ReadonlyArray<{ src: string; alt: string }>;
  onClose?: () => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

const DEFAULT_IMAGES = [
  { src: "/images/a.png", alt: "Photo one" },
  { src: "/images/b.png", alt: "Photo two" },
];

/** Step an index by one through a list of `length` items, wrapping at both ends. Returns 0 for an empty list. */
function stepIndex(from: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return (((from + delta) % length) + length) % length;
}

/**
 * Lightboxes: a full-screen view of one image at a time. Arrow keys and the Previous and Next controls step through
 * the images, wrapping at both ends; Escape and the Close control dismiss the view, and focus returns to the opener
 * (ADR-0014). Tab cycles inside the view. No images shows a sentence saying so.
 */
export function Lightboxes({
  images = DEFAULT_IMAGES,
  onClose,
  loading = false,
  error,
  disabled = false,
}: LightboxesProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const current = images[index];

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    onClose?.();
    triggerRef.current?.focus();
  }

  function step(delta: number) {
    setIndex((i) => stepIndex(i, delta, images.length));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    const focusIndex = items.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey
      ? previousFocusIndex(focusIndex, items.length)
      : nextFocusIndex(focusIndex, items.length);
    if (next >= 0) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading images…</p>;
  else if (!current) content = <p>No images to show.</p>;
  else
    content = (
      <>
        <img src={current.src} alt={current.alt} data-index={index} />
        <p>
          {index + 1} of {images.length}
        </p>
        <div data-lightboxes-controls>
          <button type="button" onClick={() => step(-1)}>
            Previous image
          </button>
          <button type="button" onClick={() => step(1)}>
            Next image
          </button>
        </div>
      </>
    );

  return (
    <div
      data-lightboxes-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button ref={triggerRef} type="button" disabled={disabled} onClick={() => setOpen(true)}>
        Open gallery
      </button>
      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery"
          tabIndex={-1}
          data-lightboxes-panel
          onKeyDown={onKeyDown}
        >
          <button type="button" onClick={close}>
            Close
          </button>
          {content}
        </div>
      ) : null}
    </div>
  );
}
