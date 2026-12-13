import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "vertical-dividers";
const CONTAINER_CSS = [
  "[data-vertical-dividers-root] { display: flex; justify-content: center; align-items: stretch; min-height: 24px; }",
  "[data-vertical-dividers-root] [data-vdivider] { width: 1px; background: var(--ds-border); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-vertical-dividers-root] { min-height: 32px; } [data-vertical-dividers-root] [data-vdivider] { width: 2px; }",
  ),
].join("\n");

export interface VerticalDividersProps {
  label?: string;
}

/** VerticalDividers: a thin vertical rule between side-by-side items; labelled when it separates named groups, decorative otherwise (ADR-0014). */
export function VerticalDividers({ label = "" }: VerticalDividersProps) {
  const text = label.trim();
  return (
    <div
      data-vertical-dividers-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {text === "" ? (
        <span aria-hidden="true" data-vdivider />
      ) : (
        <span role="separator" aria-orientation="vertical" aria-label={text} data-vdivider />
      )}
    </div>
  );
}
