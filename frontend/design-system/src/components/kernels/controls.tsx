import { useId, useRef, useState, type ReactNode } from "react";
import { Button, type PrimitiveVariant, type PrimitiveSize } from "../primitives";
import { Text } from "../primitives";

/**
 * Real, accessible interactive controls for the design-system catalog.
 *
 * Every control here has genuine behaviour (React state, event handling,
 * keyboard support) and proper ARIA semantics — these are the kernels the
 * catalog's button/toggle/checkbox/radio/slider/segmented/rating components
 * compose. All visuals are token-driven (CSS custom properties from
 * `tokens/tokens.css`).
 */

const focusRing = "var(--ds-color-brand-400)";

function useControlId(provided: string | undefined, prefix: string) {
  const auto = useId();
  return provided ?? `${prefix}-${auto}`;
}

/* ---- Toggle button (aria-pressed) ---- */

export interface ToggleButtonProps {
  pressed?: boolean;
  defaultPressed?: boolean;
  onChange?: (pressed: boolean) => void;
  disabled?: boolean;
  variant?: PrimitiveVariant;
  children?: ReactNode;
  className?: string;
}

export function ToggleButton({
  pressed,
  defaultPressed = false,
  onChange,
  disabled,
  variant = "secondary",
  children,
  className,
}: ToggleButtonProps) {
  const [internal, setInternal] = useState(defaultPressed);
  const isPressed = pressed ?? internal;
  return (
    <button
      type="button"
      className={["ds-button", `ds-button--${variant}`, "ds-toggle", className]
        .filter(Boolean)
        .join(" ")}
      aria-pressed={isPressed}
      disabled={disabled}
      data-state={isPressed ? "on" : "off"}
      onClick={() => {
        const next = !isPressed;
        if (pressed === undefined) setInternal(next);
        onChange?.(next);
      }}
      style={
        isPressed
          ? { background: "var(--ds-color-brand-600)", color: "var(--ds-color-neutral-0)" }
          : undefined
      }
    >
      {children}
    </button>
  );
}

/* ---- Switch (role=switch) ---- */

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  id?: string;
}

export function Switch({
  checked,
  defaultChecked = false,
  onChange,
  label,
  disabled,
  id,
}: SwitchProps) {
  const autoId = useControlId(id, "ds-switch");
  const [internal, setInternal] = useState(defaultChecked);
  const isOn = checked ?? internal;
  return (
    <span
      className="ds-switch-field"
      style={{ display: "inline-flex", alignItems: "center", gap: "var(--ds-space-2)" }}
    >
      <button
        type="button"
        role="switch"
        id={autoId}
        aria-checked={isOn}
        aria-label={label}
        disabled={disabled}
        data-state={isOn ? "checked" : "unchecked"}
        className="ds-switch"
        onClick={() => {
          const next = !isOn;
          if (checked === undefined) setInternal(next);
          onChange?.(next);
        }}
        style={{
          position: "relative",
          width: "2.5rem",
          height: "1.375rem",
          borderRadius: "var(--ds-radius-full)",
          border: "1px solid var(--ds-border-strong)",
          background: isOn ? "var(--ds-color-brand-600)" : "var(--ds-surface-sunken)",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.55 : 1,
          transition: "background var(--ds-transition-fast)",
          flex: "0 0 auto",
          padding: 0,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "0.1875rem",
            left: isOn ? "1.25rem" : "0.1875rem",
            width: "1rem",
            height: "1rem",
            borderRadius: "var(--ds-radius-full)",
            background: "var(--ds-color-neutral-0)",
            boxShadow: "var(--ds-shadow-sm)",
            transition: "left var(--ds-transition-fast)",
          }}
        />
      </button>
      {label && (
        <label htmlFor={autoId} style={{ fontSize: "var(--ds-text-sm)", color: "var(--ds-text)" }}>
          {label}
        </label>
      )}
    </span>
  );
}

/* ---- Checkbox (with indeterminate) ---- */

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  value?: string;
  name?: string;
  id?: string;
}

export function Checkbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  label,
  disabled,
  value,
  name,
  id,
}: CheckboxProps) {
  const autoId = useControlId(id, "ds-checkbox");
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState(defaultChecked);
  const isChecked = checked ?? internal;
  // Sync the DOM indeterminate property (not expressible as an attribute).
  if (inputRef.current) inputRef.current.indeterminate = indeterminate && !isChecked;
  return (
    <span
      className="ds-checkbox-field"
      style={{ display: "inline-flex", alignItems: "center", gap: "var(--ds-space-2)" }}
    >
      <input
        ref={inputRef}
        type="checkbox"
        id={autoId}
        name={name}
        value={value}
        checked={isChecked}
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : isChecked}
        onChange={(e) => {
          const next = e.target.checked;
          if (checked === undefined) setInternal(next);
          onChange?.(next);
        }}
        style={{
          width: "1rem",
          height: "1rem",
          accentColor: "var(--ds-color-brand-600)",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      />
      {label && (
        <label
          htmlFor={autoId}
          style={{
            fontSize: "var(--ds-text-sm)",
            color: disabled ? "var(--ds-text-subtle)" : "var(--ds-text)",
          }}
        >
          {label}
        </label>
      )}
    </span>
  );
}

export interface CheckboxGroupProps {
  label?: string;
  options?: ReadonlyArray<{ value: string; label: string; defaultChecked?: boolean }>;
  value?: readonly string[];
  onChange?: (values: string[]) => void;
  disabled?: boolean;
}

export function CheckboxGroup({
  label,
  options = [],
  value,
  onChange,
  disabled,
}: CheckboxGroupProps) {
  const [internal, setInternal] = useState<string[]>(
    options.filter((o) => o.defaultChecked).map((o) => o.value),
  );
  const selected = value ?? internal;
  const toggle = (v: string) => {
    const next = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };
  return (
    <fieldset
      style={{
        border: "1px solid var(--ds-border)",
        borderRadius: "var(--ds-radius-md)",
        padding: "var(--ds-space-3)",
      }}
    >
      {label && (
        <legend
          style={{
            fontSize: "var(--ds-text-sm)",
            fontWeight: "var(--ds-weight-medium)",
            padding: "0 var(--ds-space-1)",
          }}
        >
          {label}
        </legend>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--ds-space-2)" }}>
        {options.map((o) => (
          <Checkbox
            key={o.value}
            value={o.value}
            label={o.label}
            checked={selected.includes(o.value)}
            onChange={() => toggle(o.value)}
            disabled={disabled}
          />
        ))}
      </div>
    </fieldset>
  );
}

/* ---- Radio group (roving focus + arrow keys) ---- */

export interface RadioGroupProps {
  label?: string;
  name?: string;
  options?: ReadonlyArray<{ value: string; label: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
}

export function RadioGroup({
  label,
  name,
  options = [],
  value,
  defaultValue,
  onChange,
  disabled,
  orientation = "vertical",
}: RadioGroupProps) {
  const autoName = useControlId(name, "ds-radio");
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const selected = value ?? internal;
  const select = (v: string) => {
    if (value === undefined) setInternal(v);
    onChange?.(v);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = options.findIndex((o) => o.value === selected);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      select(options[(idx + 1) % options.length]?.value ?? selected);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      select(options[(idx - 1 + options.length) % options.length]?.value ?? selected);
    }
  };
  return (
    <fieldset style={{ border: "none", margin: 0, padding: 0 }}>
      {label && (
        <legend
          style={{
            fontSize: "var(--ds-text-sm)",
            fontWeight: "var(--ds-weight-medium)",
            marginBottom: "var(--ds-space-2)",
          }}
        >
          {label}
        </legend>
      )}
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKeyDown}
        style={{
          display: "flex",
          flexDirection: orientation === "vertical" ? "column" : "row",
          gap: "var(--ds-space-2)",
        }}
      >
        {options.map((o) => (
          <label
            key={o.value}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--ds-space-2)",
              fontSize: "var(--ds-text-sm)",
              cursor: disabled ? "not-allowed" : "pointer",
            }}
          >
            <input
              type="radio"
              name={autoName}
              value={o.value}
              checked={selected === o.value}
              disabled={disabled}
              onChange={() => select(o.value)}
              style={{ width: "1rem", height: "1rem", accentColor: "var(--ds-color-brand-600)" }}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ---- Rating (star rating, radio semantics) ---- */

export interface RatingProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  disabled?: boolean;
  label?: string;
}

export function Rating({
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  disabled,
  label = "Rating",
}: RatingProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const set = (v: number) => {
    if (value === undefined) setInternal(v);
    onChange?.(v);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      style={{ display: "inline-flex", gap: "var(--ds-space-1)" }}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={current === star}
          aria-label={`${star} of ${max}`}
          disabled={disabled}
          onClick={() => set(star)}
          style={{
            background: "none",
            border: "none",
            cursor: disabled ? "not-allowed" : "pointer",
            fontSize: "1.25rem",
            lineHeight: 1,
            color: star <= current ? "var(--ds-color-warning-500)" : "var(--ds-color-neutral-300)",
            padding: "var(--ds-space-1)",
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

/* ---- Slider (native range = built-in a11y) ---- */

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: string;
  showValue?: boolean;
}

export function Slider({
  value,
  defaultValue = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  label,
  showValue = true,
}: SliderProps) {
  const id = useControlId(undefined, "ds-slider");
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ds-space-2)" }}>
      {label && (
        <label htmlFor={id} style={{ fontSize: "var(--ds-text-sm)", color: "var(--ds-text)" }}>
          {label}
        </label>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={String(current)}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (value === undefined) setInternal(next);
          onChange?.(next);
        }}
        style={{
          width: "10rem",
          accentColor: "var(--ds-color-brand-600)",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      />
      {showValue && (
        <Text as="span" size="sm" tone="muted" style={{ minWidth: "2.5rem" }}>
          {current}
        </Text>
      )}
    </span>
  );
}

/* ---- Dual-thumb range slider (two synced range inputs) ---- */

export interface RangeSliderProps {
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: [number, number];
  onChange?: (range: [number, number]) => void;
  disabled?: boolean;
  label?: string;
}

export function RangeSlider({
  min = 0,
  max = 100,
  step = 1,
  defaultValue = [25, 75],
  onChange,
  disabled,
  label,
}: RangeSliderProps) {
  const [range, setRange] = useState<[number, number]>(defaultValue);
  const update = (next: [number, number]) => {
    setRange(next);
    onChange?.(next);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--ds-space-1)" }}>
      {label && (
        <Text as="span" size="sm">
          {label}
        </Text>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: "var(--ds-space-2)" }}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={range[0]}
          disabled={disabled}
          aria-label={label ? `${label} minimum` : "minimum"}
          onChange={(e) => update([Math.min(Number(e.target.value), range[1]), range[1]])}
          style={{ flex: 1, accentColor: "var(--ds-color-brand-600)" }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={range[1]}
          disabled={disabled}
          aria-label={label ? `${label} maximum` : "maximum"}
          onChange={(e) => update([range[0], Math.max(Number(e.target.value), range[0])])}
          style={{ flex: 1, accentColor: "var(--ds-color-brand-600)" }}
        />
      </div>
      <Text as="span" size="sm" tone="muted">
        {range[0]} – {range[1]}
      </Text>
    </div>
  );
}

/* ---- Numeric stepper ---- */

export interface NumericStepperProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: string;
}

export function NumericStepper({
  value,
  defaultValue = 0,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  disabled,
  label,
}: NumericStepperProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const set = (v: number) => {
    const clamped = Math.min(Math.max(v, min), max);
    if (value === undefined) setInternal(clamped);
    onChange?.(clamped);
  };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        border: "1px solid var(--ds-border-strong)",
        borderRadius: "var(--ds-radius-md)",
        overflow: "hidden",
      }}
    >
      <button
        type="button"
        aria-label="decrease"
        disabled={disabled || current <= min}
        onClick={() => set(current - step)}
        style={stepperBtn}
      >
        −
      </button>
      <input
        type="number"
        aria-label={label ?? "value"}
        value={current}
        min={min === -Infinity ? undefined : min}
        max={max === Infinity ? undefined : max}
        step={step}
        disabled={disabled}
        onChange={(e) => set(Number(e.target.value))}
        style={{
          width: "4rem",
          textAlign: "center",
          border: "none",
          borderLeft: "1px solid var(--ds-border)",
          borderRight: "1px solid var(--ds-border)",
          background: "var(--ds-surface)",
          color: "var(--ds-text)",
          fontSize: "var(--ds-text-sm)",
          padding: "var(--ds-space-1)",
        }}
      />
      <button
        type="button"
        aria-label="increase"
        disabled={disabled || current >= max}
        onClick={() => set(current + step)}
        style={stepperBtn}
      >
        +
      </button>
    </span>
  );
}

const stepperBtn: React.CSSProperties = {
  background: "var(--ds-surface-muted)",
  border: "none",
  cursor: "pointer",
  padding: "var(--ds-space-1) var(--ds-space-2)",
  color: "var(--ds-text)",
  fontSize: "var(--ds-text-sm)",
};

/* ---- Segmented control (radiogroup of buttons) ---- */

export interface SegmentedControlProps {
  options?: ReadonlyArray<{ value: string; label: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  label?: string;
  size?: PrimitiveSize;
}

export function SegmentedControl({
  options = [],
  value,
  defaultValue,
  onChange,
  disabled,
  label,
  size = "md",
}: SegmentedControlProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const selected = value ?? internal;
  const select = (v: string) => {
    if (value === undefined) setInternal(v);
    onChange?.(v);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      style={{
        display: "inline-flex",
        border: "1px solid var(--ds-border-strong)",
        borderRadius: "var(--ds-radius-md)",
        overflow: "hidden",
      }}
    >
      {options.map((o, i) => {
        const active = selected === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => select(o.value)}
            className={`ds-button ds-button--${size}`}
            style={{
              border: "none",
              borderLeft: i === 0 ? "none" : "1px solid var(--ds-border-strong)",
              borderRadius: 0,
              background: active ? "var(--ds-color-brand-600)" : "var(--ds-surface)",
              color: active ? "var(--ds-color-neutral-0)" : "var(--ds-text)",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---- Button group / icon button / FAB ---- */

export interface ButtonGroupProps {
  children?: ReactNode;
  label?: string;
}

export function ButtonGroup({ children, label }: ButtonGroupProps) {
  return (
    <div role="group" aria-label={label} style={{ display: "inline-flex" }}>
      {children}
    </div>
  );
}

export interface IconButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  variant?: PrimitiveVariant;
  size?: PrimitiveSize;
  icon?: ReactNode;
  children?: ReactNode;
}

export function IconButton({
  label,
  onClick,
  disabled,
  variant = "secondary",
  size = "md",
  icon,
  children,
}: IconButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {icon ?? children ?? label.slice(0, 1)}
    </Button>
  );
}

export interface FloatingActionButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

export function FloatingActionButton({
  label,
  onClick,
  disabled,
  icon,
  children,
}: FloatingActionButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: "3.5rem",
        height: "3.5rem",
        borderRadius: "var(--ds-radius-full)",
        border: "none",
        background: "var(--ds-color-brand-600)",
        color: "var(--ds-color-neutral-0)",
        boxShadow: "var(--ds-shadow-lg)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
        fontSize: "1.5rem",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon ?? children ?? "+"}
    </button>
  );
}

export { focusRing };
