import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "backtotop";
const CONTAINER_CSS = [
  "[data-back-to-top-root] button { min-height: 44px; min-width: 44px; background: var(--ds-surface-muted); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-full); }",
  "[data-back-to-top-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(CONTAINER_NAME, "md", "[data-back-to-top-root] button { padding-inline: 16px; }"),
].join("\n");

/** The button appears once the reader has scrolled past the threshold; not before (ADR-0014). */
export function shouldShowBackToTop(scrollY: number, threshold: number): boolean {
  return Number.isFinite(scrollY) && scrollY > threshold;
}

/** Whether the reader asked for less motion; without matchMedia the jump is smooth. */
function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

export interface BackToTopButtonsProps {
  threshold?: number;
  scrollY?: number;
  onTop?: () => void;
}

/**
 * BackToTopButtons: shown only after scrolling past the threshold. Activating it scrolls to the top, smoothly unless the
 * reader prefers reduced motion, and reports the jump through onTop.
 */
export function BackToTopButtons({ threshold = 300, scrollY, onTop }: BackToTopButtonsProps) {
  const [jumps, setJumps] = useState(0);
  const visible = shouldShowBackToTop(scrollY ?? 0, threshold);
  if (!visible) return null;
  return (
    <div
      data-back-to-top-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        type="button"
        aria-label="Back to top"
        data-jumps={jumps}
        onClick={() => {
          setJumps((n) => n + 1);
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
          onTop?.();
        }}
      >
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  );
}
