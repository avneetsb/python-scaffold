/** The header turns compact once the page has scrolled past the threshold; not before (ADR-0014). */
export function isCompactHeader(scrollY: number, threshold: number): boolean {
  return Number.isFinite(scrollY) && scrollY > threshold;
}

export interface StickyHeadersProps {
  title?: string;
  scrollY?: number;
  threshold?: number;
}

/** StickyHeaders: a header that stays at the top; it shrinks once the reader has scrolled past the threshold. */
export function StickyHeaders({
  title = "Dashboard",
  scrollY = 0,
  threshold = 80,
}: StickyHeadersProps) {
  const compact = isCompactHeader(scrollY, threshold);
  return (
    <header className="ds-sticky-top" data-compact={compact}>
      <h2 className={compact ? "text-sm" : "text-xl"}>{title}</h2>
    </header>
  );
}
