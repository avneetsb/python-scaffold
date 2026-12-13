import { useState } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "carousel";
const CONTAINER_CSS = [
  "[data-carousel-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-carousel-root] [data-carousel-slide] { padding-inline: var(--ds-space-6); }",
  ),
].join("\n");

export interface CarouselsProps {
  slides?: readonly string[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/** Index after wrapping `index` into the range 0 to count - 1. Pure; `count` must be positive. */
function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/**
 * Carousels: one slide at a time; previous and next wrap around the ends (ADR-0014). The container is
 * `aria-roledescription="carousel"` and each slide is a group labelled "n of N" (WAI-ARIA carousel pattern). Controls
 * are native buttons and do not move focus; the slide change is announced politely. With no slides, or while loading
 * or failing, the component says so and hides the controls.
 */
export function Carousels({
  slides = ["First slide", "Second slide", "Third slide"],
  defaultIndex = 0,
  onIndexChange,
  label = "Slides",
  disabled = false,
  loading = false,
  error,
}: CarouselsProps) {
  const count = slides.length;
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
        Loading slides
      </p>
    );
  if (count === 0) return <p>No slides to show.</p>;

  return (
    <section
      data-carousel-root
      aria-roledescription="carousel"
      aria-label={label}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div className="ds-flex ds-items-center ds-gap-2">
        <button
          type="button"
          aria-label="Previous slide"
          disabled={disabled}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <div
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${count}`}
          aria-live="polite"
          data-carousel-slide
          data-slide-index={index}
          className="ds-flex-1"
        >
          {slides[index]}
        </div>
        <button type="button" aria-label="Next slide" disabled={disabled} onClick={() => move(1)}>
          ›
        </button>
      </div>
    </section>
  );
}
