export interface SkipToContentLinksProps {
  targetId?: string;
  label?: string;
}

/** SkipToContentLinks: a link, visible on focus, that moves keyboard users past repeated navigation (ADR-0014). */
export function SkipToContentLinks({
  targetId = "main-content",
  label = "Skip to main content",
}: SkipToContentLinksProps) {
  return (
    <a href={`#${targetId}`} className="ds-sr-only ds-sr-only-focusable">
      {label}
    </a>
  );
}
