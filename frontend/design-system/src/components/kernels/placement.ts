/**
 * Placement kernel: JavaScript fallback for floating elements (popovers,
 * menus, tooltips). Where CSS anchor positioning is supported it is used as a
 * progressive enhancement; everywhere else this function computes the position.
 *
 * Pure geometry: it takes rectangles in CSS pixels and returns coordinates, so
 * it is tested without a browser. The chosen side flips to the opposite side
 * when the preferred side does not fit in the viewport, and the floating box
 * is clamped horizontally so it stays on screen. No runtime dependency.
 */

export type Side = "top" | "bottom";

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PlacementResult {
  side: Side;
  left: number;
  top: number;
}

/** Vertical space needed above or below the anchor, plus the gap between them. */
export function fits(
  anchor: Rect,
  floatingHeight: number,
  viewportHeight: number,
  side: Side,
  gap: number,
): boolean {
  const spaceAbove = anchor.top;
  const spaceBelow = viewportHeight - (anchor.top + anchor.height);
  const needed = floatingHeight + gap;
  return side === "top" ? spaceAbove >= needed : spaceBelow >= needed;
}

/**
 * Compute where a floating box of `floating` size should sit relative to
 * `anchor`, inside a viewport of `viewport` size. Prefers `preferred`; flips
 * when it does not fit. Clamps left so the box stays within the viewport.
 */
export function computePlacement(
  anchor: Rect,
  floating: { width: number; height: number },
  viewport: { width: number; height: number },
  preferred: Side = "bottom",
  gap = 8,
): PlacementResult {
  const opposite: Side = preferred === "bottom" ? "top" : "bottom";
  const side = fits(anchor, floating.height, viewport.height, preferred, gap)
    ? preferred
    : opposite;
  const rawLeft = anchor.left;
  const maxLeft = Math.max(0, viewport.width - floating.width);
  const left = Math.min(Math.max(0, rawLeft), maxLeft);
  const top =
    side === "bottom" ? anchor.top + anchor.height + gap : anchor.top - floating.height - gap;
  return { side, left, top };
}

/**
 * True when the engine supports CSS anchor positioning. The check is
 * feature detection only; callers use `computePlacement` when it returns false.
 */
export function supportsAnchorPositioning(
  css: { supports?: (prop: string, value: string) => boolean } | undefined,
): boolean {
  if (!css || typeof css.supports !== "function") return false;
  return css.supports("anchor-name", "--a");
}
