import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "shimmer";
const CONTAINER_CSS = [
  "[data-shimmer-root] [data-shimmer] { display: flex; flex-direction: column; gap: var(--ds-space-2); }",
  containerRule(
    "shimmer",
    "md",
    "[data-shimmer-root] [data-shimmer] { flex-direction: row; } [data-shimmer-root] [data-shimmer-block] { flex: 1; }",
  ),
].join("\n");

/** Shimmer block count kept within 1 to 8, rounding fractions; a non-finite value uses 1. */
export function shimmerBlocks(requested: number): number {
  if (!Number.isFinite(requested)) return 1;
  return Math.min(8, Math.max(1, Math.round(requested)));
}

export interface ShimmerPlaceholdersProps {
  blocks?: number;
  label?: string;
}

/** ShimmerPlaceholders: animated grey blocks standing in for a card while it loads, announced as busy; the animation is the shared skeleton pulse, which stops under reduced motion, and the count is bounded (ADR-0014). */
export function ShimmerPlaceholders({
  blocks = 2,
  label = "Loading card",
}: ShimmerPlaceholdersProps) {
  const count = shimmerBlocks(blocks);
  return (
    <div data-shimmer-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="status" aria-busy="true" aria-label={label} data-blocks={count} data-shimmer>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="ds-skeleton ds-h-4 ds-rounded" data-shimmer-block />
        ))}
      </div>
    </div>
  );
}
