import { useState } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "image-sliders";
const CONTAINER_CSS = [
  "[data-image-sliders-root] button { min-height: 44px; min-width: 44px; }",
  "[data-image-sliders-root] img { display: block; max-width: 100%; height: auto; }",
  containerRule(CONTAINER_NAME, "md", "[data-image-sliders-root] img { margin-inline: auto; }"),
].join("\n");

export interface ImageSlidersProps {
  images?: ReadonlyArray<{ src: string; alt: string }>;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

const DEFAULT_IMAGES = [
  { src: "/images/one.png", alt: "First image" },
  { src: "/images/two.png", alt: "Second image" },
];

/** Index after wrapping `index` into the range 0 to count - 1. Pure; `count` must be positive. */
function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/**
 * ImageSliders: one image at a time with previous and next that wrap; the position is reported (ADR-0014).
 * The position is written as text ("2 of 3") and announced politely, so it does not depend on the picture. With no
 * images, or while loading or failing, the component says so and hides the controls.
 */
export function ImageSliders({
  images = DEFAULT_IMAGES,
  defaultIndex = 0,
  onIndexChange,
  label = "Gallery",
  disabled = false,
  loading = false,
  error,
}: ImageSlidersProps) {
  const count = images.length;
  const [index, setIndex] = useState(() => (count > 0 ? wrapIndex(defaultIndex, count) : 0));

  function move(delta: number) {
    const next = wrapIndex(index + delta, count);
    setIndex(next);
    onIndexChange?.(next);
  }

  if (error) return <p role="alert">{error}</p>;
  if (loading)
    return (
      <p role="status" aria-live="polite">
        Loading images
      </p>
    );
  if (count === 0) return <p>No images to show.</p>;

  const current = images[index];
  return (
    <section
      data-image-sliders-root
      aria-label={label}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div className="ds-flex ds-items-center ds-gap-2">
        <button
          type="button"
          aria-label="Previous image"
          disabled={disabled}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        {current ? <img src={current.src} alt={current.alt} data-index={index} /> : null}
        <button type="button" aria-label="Next image" disabled={disabled} onClick={() => move(1)}>
          ›
        </button>
      </div>
      <p aria-live="polite">
        {index + 1} of {count}
      </p>
    </section>
  );
}
