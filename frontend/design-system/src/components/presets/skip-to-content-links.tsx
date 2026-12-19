import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "skiplink";
const CONTAINER_CSS = [
  "[data-skip-root] a:focus { min-height: 44px; min-width: 44px; display: inline-flex; align-items: center; padding-inline: 16px; background: var(--ds-surface); color: var(--ds-text); outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(CONTAINER_NAME, "md", "[data-skip-root] a:focus { padding-inline: 24px; }"),
].join("\n");

/** Moves focus to the skip target so the next Tab continues from the main content (GOV.UK skip link behaviour). */
function focusTarget(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus();
}

export interface SkipToContentLinksProps {
  targetId?: string;
  label?: string;
}

/**
 * SkipToContentLinks: a link, hidden until it has keyboard focus, that moves keyboard users past repeated navigation.
 * Activating it jumps to the target and moves focus there. An empty target renders nothing, since the link would go nowhere.
 */
export function SkipToContentLinks({
  targetId = "main-content",
  label = "Skip to main content",
}: SkipToContentLinksProps) {
  if (targetId === "") return null;
  return (
    <div data-skip-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <a
        href={`#${targetId}`}
        className="ds-sr-only ds-sr-only-focusable"
        onClick={() => focusTarget(targetId)}
      >
        {label}
      </a>
    </div>
  );
}
