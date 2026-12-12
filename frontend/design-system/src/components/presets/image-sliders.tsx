import { useState } from "react";

import { stepIndex } from "./horizontal-tabs";

export interface ImageSlidersProps {
  images?: ReadonlyArray<{ src: string; alt: string }>;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
}

const DEFAULT_IMAGES = [
  { src: "/images/one.png", alt: "First image" },
  { src: "/images/two.png", alt: "Second image" },
];

/** ImageSliders: one image at a time with previous and next that wrap; the position is reported (ADR-0014). */
export function ImageSliders({
  images = DEFAULT_IMAGES,
  defaultIndex = 0,
  onIndexChange,
  label = "Gallery",
}: ImageSlidersProps) {
  const [index, setIndex] = useState(stepIndex(defaultIndex, 0, images.length));

  function move(delta: number) {
    const next = stepIndex(index, delta, images.length);
    setIndex(next);
    onIndexChange?.(next);
  }

  const current = images[index];
  return (
    <section aria-label={label}>
      <button type="button" aria-label="Previous image" onClick={() => move(-1)}>
        ‹
      </button>
      {current ? <img src={current.src} alt={current.alt} data-index={index} /> : null}
      <button type="button" aria-label="Next image" onClick={() => move(1)}>
        ›
      </button>
    </section>
  );
}
