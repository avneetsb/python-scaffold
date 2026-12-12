/**
 * Responsive kernel: container-query breakpoints `sm`, `md`, `lg`, with a
 * viewport media-query fallback for engines without container queries.
 *
 * Every component adapts to its own container, not the viewport (D5). The
 * thresholds below are the single source for `@container` rules and for the
 * JavaScript width lookup. Pure functions only: no runtime dependency.
 */

export type Breakpoint = "sm" | "md" | "lg";

/** Minimum container inline size (px) at which each breakpoint applies. */
export const BREAKPOINT_MIN_PX: Readonly<Record<Breakpoint, number>> = {
  sm: 0,
  md: 640,
  lg: 1024,
};

/** Return the largest breakpoint whose minimum is <= the container width. Pure. */
export function breakpointFor(widthPx: number): Breakpoint {
  if (!Number.isFinite(widthPx) || widthPx < 0) return "sm";
  if (widthPx >= BREAKPOINT_MIN_PX.lg) return "lg";
  if (widthPx >= BREAKPOINT_MIN_PX.md) return "md";
  return "sm";
}

/**
 * Build a `@container` rule that applies `body` at `breakpoint` and above.
 * `containerName` names the container so nested containers do not interfere.
 */
export function containerRule(containerName: string, breakpoint: Breakpoint, body: string): string {
  const min = BREAKPOINT_MIN_PX[breakpoint];
  if (min === 0) return body;
  return `@container ${containerName} (min-width: ${min}px) { ${body} }`;
}

/**
 * Build the viewport fallback `@media` rule for engines without container
 * queries. Used only where a component cannot rely on its container.
 */
export function viewportFallbackRule(breakpoint: Breakpoint, body: string): string {
  const min = BREAKPOINT_MIN_PX[breakpoint];
  if (min === 0) return body;
  return `@media (min-width: ${min}px) { ${body} }`;
}

/** The breakpoint names in ascending order. */
export const BREAKPOINTS: readonly Breakpoint[] = ["sm", "md", "lg"];
