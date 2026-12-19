import { contrastRatio } from "./theme";

/**
 * Color kernel: token-based contrast classification and a swatch primitive.
 *
 * `contrastStatus` reports the WCAG level a foreground/background pair meets:
 * "aa-text" (4.5:1), "aa-large" (3:1, large text and non-text UI), or "fail".
 * The swatch shows its colour as text too, so colour is never the only way a
 * value is communicated (W3C 1.4.1). Pure functions plus one presentational
 * component; no runtime dependency.
 */

export type ContrastStatus = "aa-text" | "aa-large" | "fail";

/** WCAG level reached by a foreground/background pair. Pure. */
export function contrastStatus(foreground: string, background: string): ContrastStatus {
  const ratio = contrastRatio(foreground, background);
  if (ratio >= 4.5) return "aa-text";
  if (ratio >= 3) return "aa-large";
  return "fail";
}

export interface ColorSwatchProps {
  hex: string;
  label: string;
}

/** A colour chip with its hex value written as text beside it. */
export function ColorSwatch({ hex, label }: ColorSwatchProps) {
  return (
    <span role="img" aria-label={`${label} ${hex}`} data-swatch={hex}>
      <span
        style={{ display: "inline-block", width: "1rem", height: "1rem", background: hex }}
        aria-hidden="true"
      />{" "}
      <span>{hex}</span>
    </span>
  );
}
