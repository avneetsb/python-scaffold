/** A stat rendered as a whole number with its unit; non-finite values are shown as an explicit dash. */
export function statText(value: number, unit: string): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = Math.round(value);
  return unit.trim() === "" ? String(rounded) : `${rounded} ${unit.trim()}`;
}

export interface StatBlocksProps {
  label?: string;
  value?: number;
  unit?: string;
}

/** StatBlocks: one headline figure with a plain label; a non-finite figure shows a dash rather than NaN (ADR-0014). */
export function StatBlocks({
  label = "Average response",
  value = 182.4,
  unit = "ms",
}: StatBlocksProps) {
  return (
    <div aria-label={label}>
      <p>{label}</p>
      <p>{statText(value, unit)}</p>
    </div>
  );
}
