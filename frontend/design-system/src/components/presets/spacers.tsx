import type { CSSProperties } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "spacers";
const CONTAINER_CSS = [
  "[data-spacers-root] [data-spacer] { height: calc(var(--spacer-px) / 2); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-spacers-root] [data-spacer] { height: var(--spacer-px); }",
  ),
].join("\n");

/** A spacer size kept between 0 and 256 pixels, rounded; a non-finite size is 0. */
export function spacerPx(size: number): number {
  if (!Number.isFinite(size)) return 0;
  return Math.min(256, Math.max(0, Math.round(size)));
}

export interface SpacersProps {
  size?: number;
}

/** Spacers: empty space between two elements, bounded so a bad value cannot push content off screen; narrow containers (below 640px) take half the size (ADR-0014). */
export function Spacers({ size = 16 }: SpacersProps) {
  const px = spacerPx(size);
  return (
    <div
      data-spacers-root
      style={
        {
          containerType: "inline-size",
          containerName: CONTAINER_NAME,
          "--spacer-px": `${px}px`,
        } as CSSProperties
      }
    >
      <style>{CONTAINER_CSS}</style>
      <div aria-hidden="true" data-spacer data-size={px} />
    </div>
  );
}
