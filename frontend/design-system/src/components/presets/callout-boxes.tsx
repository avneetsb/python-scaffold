import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "callout";
const CONTAINER_CSS = [
  "[data-callout-root] [data-callout] { padding: var(--ds-space-3) var(--ds-space-4); background: var(--ds-surface-muted); color: var(--ds-text); border: 1px solid var(--ds-border); border-left: 4px solid var(--ds-color-brand-500); border-radius: var(--ds-radius-md); }",
  '[data-callout-root] [data-callout][data-tone="tip"] { border-left-color: var(--ds-color-success-600); }',
  '[data-callout-root] [data-callout][data-tone="warning"] { border-left-color: var(--ds-color-warning-600); }',
  containerRule(
    "callout",
    "md",
    "[data-callout-root] [data-callout] { padding: var(--ds-space-4) var(--ds-space-5); }",
  ),
].join("\n");

export type CalloutTone = "note" | "tip" | "warning";

/** The heading a tone announces with; an unknown tone falls back to "Note" rather than inventing one. */
export function calloutHeading(tone: string): string {
  if (tone === "tip") return "Tip";
  if (tone === "warning") return "Warning";
  return "Note";
}

export interface CalloutBoxesProps {
  tone?: CalloutTone;
  children?: ReactNode;
}

/** CalloutBoxes: a note set apart from the text, labelled by its tone so the kind of note is clear without colour; a callout with no content shows nothing (ADR-0014). */
export function CalloutBoxes({
  tone = "note",
  children = "Read this before you start.",
}: CalloutBoxesProps) {
  if (children === null || children === false || children === "") return null;
  return (
    <div data-callout-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <aside aria-label={calloutHeading(tone)} data-callout data-tone={tone}>
        <strong>{calloutHeading(tone)}:</strong> {children}
      </aside>
    </div>
  );
}
