import type { KeyboardEvent } from "react";

/** A key activates the card when it is Enter or Space; every other key is ignored. */
export function isActivationKey(key: string): boolean {
  return key === "Enter" || key === " ";
}

export interface InteractiveCardsProps {
  title?: string;
  summary?: string;
  onActivate?: () => void;
}

/** InteractiveCards: a whole card that acts as one button; click, Enter and Space all activate it (ADR-0014). */
export function InteractiveCards({
  title = "Quarterly report",
  summary = "Revenue and costs.",
  onActivate,
}: InteractiveCardsProps) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (isActivationKey(event.key)) {
      event.preventDefault();
      onActivate?.();
    }
  }
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={title}
      onClick={() => onActivate?.()}
      onKeyDown={onKeyDown}
    >
      <h3>{title}</h3>
      <p>{summary}</p>
    </div>
  );
}
