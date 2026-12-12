import { useState, type KeyboardEvent } from "react";

import { stepIndex } from "./horizontal-tabs";

export interface LightboxesProps {
  images?: ReadonlyArray<{ src: string; alt: string }>;
  onClose?: () => void;
}

const DEFAULT_IMAGES = [
  { src: "/images/a.png", alt: "Photo one" },
  { src: "/images/b.png", alt: "Photo two" },
];

/** Lightboxes: a full-screen view of one image at a time; arrows step through (wrapping) and Escape closes (ADR-0014). */
export function Lightboxes({ images = DEFAULT_IMAGES, onClose }: LightboxesProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const current = images[index];

  function close() {
    setOpen(false);
    onClose?.();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") setIndex((i) => stepIndex(i, 1, images.length));
    if (event.key === "ArrowLeft") setIndex((i) => stepIndex(i, -1, images.length));
  }

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open gallery
      </button>
      {open && current ? (
        <div role="dialog" aria-modal="true" aria-label="Gallery" onKeyDown={onKeyDown}>
          <img src={current.src} alt={current.alt} data-index={index} />
          <button type="button" onClick={close}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}
