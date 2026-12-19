import type {
  ButtonHTMLAttributes,
  CSSProperties,
  ElementType,
  InputHTMLAttributes,
  ReactNode,
} from "react";

export type PrimitiveVariant = "primary" | "secondary" | "ghost" | "danger";
export type PrimitiveSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PrimitiveVariant;
  size?: PrimitiveSize;
  children?: ReactNode;
}

/** Button — the primary action primitive. */
export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = ["ds-button", `ds-button--${variant}`, `ds-button--${size}`, className]
    .filter(Boolean)
    .join(" ");
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Accessible label; also derives the input id when none is given. */
  label?: string;
  invalid?: boolean;
}

/** Input — a labeled text field primitive. */
export function Input({ label, invalid = false, className, id, ...rest }: InputProps) {
  const derivedId =
    id ?? (label ? `ds-input-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined);
  const classes = ["ds-input", invalid ? "ds-input--invalid" : undefined, className]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="ds-field">
      {label ? (
        <label className="ds-field__label" htmlFor={derivedId}>
          {label}
        </label>
      ) : null}
      <input id={derivedId} className={classes} aria-invalid={invalid || undefined} {...rest} />
    </div>
  );
}

export interface TextProps {
  as?: ElementType;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  weight?: "regular" | "medium" | "semibold" | "bold";
  tone?: "default" | "muted" | "subtle" | "brand" | "danger";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Text — typographic primitive driven by the token scales. */
export function Text({
  as,
  size = "md",
  weight = "regular",
  tone = "default",
  className,
  style,
  children,
}: TextProps) {
  const Tag: ElementType = as ?? "p";
  const classes = [
    "ds-text",
    `ds-text--${size}`,
    `ds-text--${weight}`,
    `ds-text--${tone}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag className={classes} style={style}>
      {children}
    </Tag>
  );
}
