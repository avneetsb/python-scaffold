/** The footer is hidden while the reader is still near the top of a short page; shown once past the threshold. */
export function isFooterVisible(scrollY: number, threshold: number): boolean {
  return Number.isFinite(scrollY) && scrollY > threshold;
}

export interface StickyFootersProps {
  text?: string;
  scrollY?: number;
  threshold?: number;
}

/** StickyFooters: a footer kept at the bottom edge; it appears once the reader has scrolled past the threshold. */
export function StickyFooters({
  text = "Saved just now",
  scrollY = 0,
  threshold = 40,
}: StickyFootersProps) {
  if (!isFooterVisible(scrollY, threshold)) return null;
  return (
    <footer className="ds-sticky-bottom" role="contentinfo">
      {text}
    </footer>
  );
}
