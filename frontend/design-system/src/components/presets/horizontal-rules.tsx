export interface HorizontalRulesProps {
  inset?: boolean;
}

/** HorizontalRules: a thin rule that separates content; an inset rule stops short of the edges (ADR-0014). */
export function HorizontalRules({ inset = false }: HorizontalRulesProps) {
  return <hr style={inset ? { marginInline: "var(--ds-space-4)" } : undefined} />;
}
