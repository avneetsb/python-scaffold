/** Clamps a progress value to 0 to 100; a non-finite value counts as 0 (ADR-0014). */
export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export interface ProgressBarsProps {
  value?: number;
  label?: string;
}

/** ProgressBars: how far a task has got; the value is clamped so an out-of-range input cannot overflow the bar. */
export function ProgressBars({ value = 0, label = "Upload progress" }: ProgressBarsProps) {
  const percent = clampProgress(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div style={{ width: `${percent}%` }} data-percent={percent} />
    </div>
  );
}
