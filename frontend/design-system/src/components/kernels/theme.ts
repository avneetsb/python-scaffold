/**
 * Theme kernel: one token set, light by default, dark via `[data-theme="dark"]`.
 *
 * Resolution order: an explicit preference wins; otherwise the
 * `prefers-color-scheme: dark` media query decides; otherwise light. Brand and
 * semantic hues are constant across themes (tokens.css); only surfaces, text
 * and borders flip. No runtime dependency: pure functions over strings and the
 * DOM element passed in, so the kernel is testable without a browser.
 */

export type ThemeName = "light" | "dark";
export type ThemePreference = ThemeName | "system";

/** Resolve a stored preference against the OS preference. Pure. */
export function resolveTheme(
  preference: ThemePreference | undefined,
  systemPrefersDark: boolean,
): ThemeName {
  if (preference === "light" || preference === "dark") return preference;
  return systemPrefersDark ? "dark" : "light";
}

/** Write the resolved theme onto an element as `data-theme`. */
export function applyTheme(element: HTMLElement, theme: ThemeName): void {
  element.setAttribute("data-theme", theme);
  element.style.colorScheme = theme;
}

/** Read the current OS preference. Returns false when `matchMedia` is unavailable. */
export function systemPrefersDark(win?: Window): boolean {
  const target = win ?? (typeof window === "undefined" ? undefined : window);
  if (!target || typeof target.matchMedia !== "function") return false;
  return target.matchMedia("(prefers-color-scheme: dark)").matches;
}

/* ---- WCAG 2.x contrast ---- */

/** Parse `#rgb` or `#rrggbb` into 0-255 channels. Throws on any other form. */
export function parseHex(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || m[1] === undefined) throw new Error(`Unsupported colour: ${hex}`);
  const raw = m[1];
  const body =
    raw.length === 3
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  const channel = (i: number): number => parseInt(body.slice(i, i + 2), 16);
  return [channel(0), channel(2), channel(4)];
}

function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Relative luminance per WCAG 2.x. */
export function relativeLuminance(hex: string): number {
  const [rc, gc, bc] = parseHex(hex);
  const r = channelLuminance(rc);
  const g = channelLuminance(gc);
  const b = channelLuminance(bc);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG 1.4.3 (normal text 4.5:1, large text 3:1) and 1.4.11 (non-text 3:1). */
export function meetsContrast(
  a: string,
  b: string,
  level: "text" | "large" | "non-text" = "text",
): boolean {
  const min = level === "text" ? 4.5 : 3;
  return contrastRatio(a, b) >= min;
}
