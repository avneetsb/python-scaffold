/** A ring's percentage clamped to 0 to 100, rounded to a whole percent; a non-finite value is 0. */
export function ringPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export interface RadialProgressRingsProps {
  value?: number;
  label?: string;
}

/** RadialProgressRings: a circular gauge for a single percentage; the value is clamped and announced (ADR-0014). */
export function RadialProgressRings({ value = 0, label = "Completion" }: RadialProgressRingsProps) {
  const percent = ringPercent(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-percent={percent}
    >
      {percent}%
    </div>
  );
}
