import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "horizontal-rules";
const CONTAINER_CSS = [
  "[data-horizontal-rules-root] hr { border: 0; border-top: 1px solid var(--ds-border); margin: var(--ds-space-3) 0; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-horizontal-rules-root] hr { margin-block: var(--ds-space-5); }",
  ),
].join("\n");

export interface HorizontalRulesProps {
  inset?: boolean;
}

/** HorizontalRules: a thin rule that separates content; an inset rule stops short of the edges (ADR-0014). */
export function HorizontalRules({ inset = false }: HorizontalRulesProps) {
  return (
    <div
      data-horizontal-rules-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <hr style={inset ? { marginInline: "var(--ds-space-4)" } : undefined} />
    </div>
  );
}
