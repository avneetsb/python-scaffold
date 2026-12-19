import { useState, type UIEvent } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "sticky-header";
const CONTAINER_CSS = [
  "[data-sticky-header-root] header { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; min-height: 44px; background: var(--ds-surface); border-bottom: 1px solid var(--ds-border); }",
  "[data-sticky-header-root] header[data-compact='true'] { min-height: 36px; }",
  "[data-sticky-header-root] [data-sticky-scroll] { max-height: 240px; overflow-y: auto; }",
  containerRule(CONTAINER_NAME, "md", "[data-sticky-header-root] header { padding-inline: 16px; }"),
].join("\n");

/** The header turns compact once the page has scrolled past the threshold; not before (ADR-0014). */
export function isCompactHeader(scrollY: number, threshold: number): boolean {
  return Number.isFinite(scrollY) && scrollY > threshold;
}

export interface StickyHeadersProps {
  title?: string;
  /** Scroll position to show; when omitted the header follows the scroll of its own region. */
  scrollY?: number;
  threshold?: number;
  rows?: number;
}

/**
 * StickyHeaders: a header that stays at the top of its scrolling region and shrinks once the reader has scrolled past
 * the threshold. The region is keyboard-focusable and named after the header (ADR-0014).
 */
export function StickyHeaders({
  title = "Dashboard",
  scrollY,
  threshold = 80,
  rows = 20,
}: StickyHeadersProps) {
  const [scrolled, setScrolled] = useState(0);
  const position = scrollY ?? scrolled;
  const compact = isCompactHeader(position, threshold);

  function onScroll(event: UIEvent<HTMLDivElement>) {
    setScrolled(event.currentTarget.scrollTop);
  }

  const lines = Array.from({ length: rows }, (_, i) => `Entry ${i + 1}`);
  return (
    <div
      data-sticky-header-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div
        role="region"
        aria-label={`${title} content`}
        tabIndex={0}
        data-sticky-scroll
        onScroll={onScroll}
      >
        <header data-compact={String(compact)}>
          <h2 style={{ margin: 0, fontSize: compact ? "14px" : "18px" }}>{title}</h2>
        </header>
        {rows === 0 ? (
          <p>Nothing below this header.</p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: "8px" }}>
            {lines.map((line) => (
              <li key={line} style={{ minHeight: "44px", display: "flex", alignItems: "center" }}>
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
