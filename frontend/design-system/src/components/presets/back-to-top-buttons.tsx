import { useState } from "react";

/** The button appears once the reader has scrolled past the threshold; not before (ADR-0014). */
export function shouldShowBackToTop(scrollY: number, threshold: number): boolean {
  return Number.isFinite(scrollY) && scrollY > threshold;
}

export interface BackToTopButtonsProps {
  threshold?: number;
  scrollY?: number;
  onTop?: () => void;
}

/** BackToTopButtons: shown only after scrolling past the threshold; activating it reports the jump. */
export function BackToTopButtons({ threshold = 300, scrollY, onTop }: BackToTopButtonsProps) {
  const [jumps, setJumps] = useState(0);
  const visible = shouldShowBackToTop(scrollY ?? 0, threshold);
  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        setJumps((n) => n + 1);
        onTop?.();
      }}
      data-jumps={jumps}
    >
      ↑
    </button>
  );
}
