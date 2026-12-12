import { useState } from "react";

import { stepIndex } from "./horizontal-tabs";

export interface CarouselsProps {
  slides?: readonly string[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
}

/** Carousels: one slide at a time; previous and next wrap around the ends (ADR-0014). */
export function Carousels({
  slides = ["First slide", "Second slide", "Third slide"],
  defaultIndex = 0,
  onIndexChange,
  label = "Slides",
}: CarouselsProps) {
  const [index, setIndex] = useState(stepIndex(defaultIndex, 0, slides.length));

  function move(delta: number) {
    const next = stepIndex(index, delta, slides.length);
    setIndex(next);
    onIndexChange?.(next);
  }

  return (
    <section aria-roledescription="carousel" aria-label={label}>
      <button type="button" aria-label="Previous slide" onClick={() => move(-1)}>
        ‹
      </button>
      <div aria-live="polite" data-slide-index={index}>
        {slides[index] ?? ""}
      </div>
      <button type="button" aria-label="Next slide" onClick={() => move(1)}>
        ›
      </button>
    </section>
  );
}
