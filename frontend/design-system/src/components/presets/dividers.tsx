export interface DividersProps {
  label?: string;
}

/** Dividers: a horizontal rule between sections, optionally with a label set into the line (ADR-0014). */
export function Dividers({ label }: DividersProps) {
  if (!label) return <hr />;
  return (
    <div role="separator" aria-label={label} className="ds-flex ds-items-center ds-gap-2">
      <span className="ds-flex-1 ds-border-t" />
      <span>{label}</span>
      <span className="ds-flex-1 ds-border-t" />
    </div>
  );
}
