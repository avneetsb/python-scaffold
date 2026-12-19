import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { type DsSurfaceProps } from "../surface";

/** A ring's percentage clamped to 0 to 100, rounded to a whole percent; a non-finite value is 0. */
export function ringPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export interface RadialProgressRingsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  value?: number;
  label?: string;
}

/**
 * RadialProgressRings: a circular gauge for a single percentage; the value is clamped and announced (ADR-0014).
 * The ring sits in the shared ChartFrame, so it names its region and states loading and errors like a chart.
 */
export function RadialProgressRings({
  value = 0,
  label = "Completion",
  loading,
  error,
  ...surface
}: RadialProgressRingsProps) {
  const percent = ringPercent(value);
  return (
    <ChartFrame
      component="radial-progress-rings"
      label={label}
      empty={false}
      loading={loading}
      error={error}
      {...surface}
    >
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
    </ChartFrame>
  );
}
