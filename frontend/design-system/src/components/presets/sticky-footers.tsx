import { useState, type UIEvent } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "sticky-footer";
const CONTAINER_CSS = [
  "[data-sticky-footer-root] [data-sticky-scroll] { max-height: 240px; overflow-y: auto; }",
  "[data-sticky-footer-root] footer { position: sticky; bottom: 0; z-index: 1; display: flex; align-items: center; min-height: 44px; background: var(--ds-surface); border-top: 1px solid var(--ds-border); }",
  containerRule(CONTAINER_NAME, "md", "[data-sticky-footer-root] footer { padding-inline: 16px; }"),
].join("\n");

/** The footer is hidden while the reader is still near the top of a short page; shown once past the threshold. */
export function isFooterVisible(scrollY: number, threshold: number): boolean {
  return Number.isFinite(scrollY) && scrollY > threshold;
}

export interface StickyFootersProps {
  text?: string;
  /** Scroll position to show; when omitted the footer follows the scroll of its own region. */
  scrollY?: number;
  threshold?: number;
  rows?: number;
}

/**
 * StickyFooters: a footer kept at the bottom edge of its scrolling region; it appears once the reader has scrolled past
 * the threshold. Empty text says there is nothing to show (ADR-0014).
 */
export function StickyFooters({
  text = "Saved just now",
  scrollY,
  threshold = 40,
  rows = 20,
}: StickyFootersProps) {
  const [scrolled, setScrolled] = useState(0);
  const position = scrollY ?? scrolled;
  const visible = isFooterVisible(position, threshold);

  function onScroll(event: UIEvent<HTMLDivElement>) {
    setScrolled(event.currentTarget.scrollTop);
  }

  const lines = Array.from({ length: rows }, (_, i) => `Item ${i + 1}`);
  return (
    <div
      data-sticky-footer-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div
        role="region"
        aria-label="Page content"
        tabIndex={0}
        data-sticky-scroll
        onScroll={onScroll}
      >
        {rows === 0 ? (
          <p>Nothing on this page.</p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: "8px" }}>
            {lines.map((line) => (
              <li key={line} style={{ minHeight: "44px", display: "flex", alignItems: "center" }}>
                {line}
              </li>
            ))}
          </ul>
        )}
        {visible ? <footer>{text.trim() === "" ? "Nothing to save" : text}</footer> : null}
      </div>
    </div>
  );
}
