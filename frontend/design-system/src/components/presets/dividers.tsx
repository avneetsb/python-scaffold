import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "dividers";
const CONTAINER_CSS = [
  "[data-dividers-root] hr { border: 0; border-top: 1px solid var(--ds-border); margin: var(--ds-space-3) 0; }",
  "[data-dividers-root] [data-divider-row] { display: flex; align-items: center; gap: var(--ds-space-2); margin: var(--ds-space-3) 0; color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-dividers-root] [data-divider-line] { flex: 1 1 auto; border-top: 1px solid var(--ds-border); }",
  "[data-dividers-root] [data-divider-text] { white-space: nowrap; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-dividers-root] hr { margin: var(--ds-space-5) 0; } [data-dividers-root] [data-divider-row] { margin: var(--ds-space-5) 0; gap: var(--ds-space-3); }",
  ),
].join("\n");

export interface DividersProps {
  label?: string;
}

/** Dividers: a horizontal rule between sections, optionally with a label set into the line; a blank label draws a plain rule (ADR-0014). */
export function Dividers({ label = "" }: DividersProps) {
  const text = label.trim();
  return (
    <div data-dividers-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {text === "" ? (
        <hr />
      ) : (
        <div role="separator" aria-label={text} data-divider-row>
          <span data-divider-line aria-hidden="true" />
          <span data-divider-text>{text}</span>
          <span data-divider-line aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
