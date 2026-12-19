import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "progress";
const CONTAINER_CSS = [
  "[data-progress-root] [data-progress] { display: flex; flex-direction: column; gap: var(--ds-space-2); color: var(--ds-text); }",
  "[data-progress-root] [data-progress-track] { height: 8px; background: var(--ds-surface-sunken); border-radius: var(--ds-radius-full); overflow: hidden; }",
  "[data-progress-root] [data-progress-fill] { height: 100%; background: var(--ds-color-brand-600); border-radius: var(--ds-radius-full); }",
  "[data-progress-root] [data-progress-value] { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    "progress",
    "md",
    "[data-progress-root] [data-progress] { flex-direction: row; align-items: center; } [data-progress-root] [data-progress-track] { flex: 1; }",
  ),
].join("\n");

/** Clamps a progress value to 0 to 100; a non-finite value counts as 0 (ADR-0014). */
export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export interface ProgressBarsProps {
  value?: number;
  label?: string;
}

/** ProgressBars: how far a task has got, as a named progressbar with the percent in words; the value is clamped so an out-of-range input cannot overflow the bar (ADR-0014). */
export function ProgressBars({ value = 0, label = "Upload progress" }: ProgressBarsProps) {
  const percent = clampProgress(value);
  return (
    <div data-progress-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div data-progress>
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent}%`}
          data-progress-track
        >
          <div data-progress-fill style={{ width: `${percent}%` }} data-percent={percent} />
        </div>
        <span data-progress-value>{percent}%</span>
      </div>
    </div>
  );
}
