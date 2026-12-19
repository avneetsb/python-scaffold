import type { KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "interactive";
const CONTAINER_CSS = [
  '[data-interactive-root] [role="button"]:focus-visible { outline: 2px solid var(--ds-color-brand-500); outline-offset: 2px; }',
  containerRule(
    CONTAINER_NAME,
    "md",
    '[data-interactive-root] [role="button"] { padding: var(--ds-space-5); }',
  ),
].join("\n");

/** A key activates the card when it is Enter or Space; every other key is ignored. */
export function isActivationKey(key: string): boolean {
  return key === "Enter" || key === " ";
}

export interface InteractiveCardsProps {
  title?: string;
  summary?: string;
  onActivate?: () => void;
  disabled?: boolean;
}

/** InteractiveCards: a whole card that acts as one button; click, Enter and Space all activate it (ADR-0014). */
export function InteractiveCards({
  title = "Quarterly report",
  summary = "Revenue and costs.",
  onActivate,
  disabled = false,
}: InteractiveCardsProps) {
  function activate() {
    if (!disabled) onActivate?.();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (isActivationKey(event.key)) {
      event.preventDefault();
      activate();
    }
  }

  return (
    <div
      data-interactive-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={title}
        className="ds-card"
        onClick={activate}
        onKeyDown={onKeyDown}
        style={{
          minHeight: "44px",
          color: "var(--ds-text)",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <h3>{title}</h3>
        <p>{summary.trim() === "" ? "No summary yet." : summary}</p>
      </div>
    </div>
  );
}
