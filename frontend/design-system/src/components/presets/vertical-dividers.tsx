export interface VerticalDividersProps {
  label?: string;
}

/** VerticalDividers: a thin vertical rule between side-by-side items; labelled when it separates named groups (ADR-0014). */
export function VerticalDividers({ label }: VerticalDividersProps) {
  if (!label) return <span aria-hidden="true" className="ds-vdivider" />;
  return (
    <div role="separator" aria-orientation="vertical" aria-label={label} className="ds-vdivider" />
  );
}
