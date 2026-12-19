import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export type DsVariant = "primary" | "secondary" | "ghost" | "danger";
export type DsSize = "sm" | "md" | "lg";

export interface DsSurfaceProps extends HTMLAttributes<HTMLElement> {
  /** Kebab-case component identifier used for styling and hooks. */
  component: string;
  /** Human-readable label rendered as the surface title. */
  label: string;
  variant?: DsVariant;
  size?: DsSize;
  disabled?: boolean;
  children?: ReactNode;
}

/**
 * DsSurface — the shared base every catalog component composes.
 *
 * Renders a titled, token-styled container; `children` fill the body. All
 * visual values come from design tokens (see `tokens/tokens.css`).
 */
export const DsSurface = forwardRef<HTMLElement, DsSurfaceProps>(function DsSurface(
  {
    component,
    label,
    variant = "primary",
    size = "md",
    disabled = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const classes = [
    "ds-surface",
    `ds-surface--${component}`,
    `ds-surface--${variant}`,
    `ds-surface--${size}`,
    disabled ? "ds-surface--disabled" : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section
      ref={ref}
      className={classes}
      data-component={component}
      data-variant={variant}
      data-size={size}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      <header className="ds-surface__header">
        <h3 className="ds-surface__title">{label}</h3>
      </header>
      <div className="ds-surface__body">
        {children ?? <span className="ds-surface__placeholder">{label}</span>}
      </div>
    </section>
  );
});
