import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "knob";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-knob-root] div { min-width: 44px; min-height: 44px; }",
);

/** Value clamped to [min, max]; a non-finite value resolves to min. */
export function clampKnob(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || max <= min) return min;
  return Math.min(max, Math.max(min, value));
}

/** Rotation in degrees over a 270-degree sweep from -135 to +135, for a value in range. */
export function knobAngle(value: number, min: number, max: number): number {
  if (max <= min) return -135;
  return -135 + ((clampKnob(value, min, max) - min) / (max - min)) * 270;
}

export interface KnobDialControlsProps {
  value?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  label?: string;
}

/** KnobDialControls: a rotary control set with the keyboard; the value is clamped and reported (ADR-0014). */
export function KnobDialControls({
  value = 50,
  min = 0,
  max = 100,
  onChange,
  label = "Volume",
}: KnobDialControlsProps) {
  const current = clampKnob(value, min, max);
  return (
    <div data-knob-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        data-angle={knobAngle(current, min, max)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight")
            onChange?.(clampKnob(current + 1, min, max));
          if (e.key === "ArrowDown" || e.key === "ArrowLeft")
            onChange?.(clampKnob(current - 1, min, max));
        }}
      />
    </div>
  );
}
