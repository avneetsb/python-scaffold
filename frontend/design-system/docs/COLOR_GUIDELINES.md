# Color guidelines

The color system is the foundation of the design language. Every color used by
a component comes from a token in [`src/tokens/tokens.css`](../src/tokens/tokens.css);
components never hard-code a hex value.

## Scales

### Brand (indigo)

`--ds-color-brand-50 … 900`. A single-hue ramp from near-white (50) to deep
indigo (900). **500/600 are the primary action colors**; 700 is the hover/active
state; 50 is the tinted background for ghost/selected states.

### Neutral (slate)

`--ds-color-neutral-0 … 900`. Surfaces, borders, and text. 0 is pure white,
900 is near-black. Text and borders pick from the ends of this ramp; muted text
uses 400–500.

### Semantic

Fixed-purpose hues that must not be substituted by brand or neutral:

| Token          | Use                                  |
| -------------- | ------------------------------------ |
| `success-*`    | confirmation, valid state, positive  |
| `warning-*`    | caution, degraded, pending attention |
| `danger-*`     | error, destructive action, invalid   |
| `info-*`       | neutral information, hints, links    |

Each semantic hue has a 500 (base) and 600 (strong/hover) step.

## Usage rules

1. **Semantic over decorative.** State (error/success/warning/info) always uses
   the semantic scale, never brand or an arbitrary neutral.
2. **Text on surface.** Body text is `--ds-text` (neutral-900 in light theme);
   secondary text is `--ds-text-muted`; hints are `--ds-text-subtle`. Never use
   brand color for body copy.
3. **Contrast.** Target WCAG AA: ≥ 4.5:1 for body text, ≥ 3:1 for large text and
   UI boundaries. The brand-600 on white and neutral-500 on white pairings meet
   this; do not lighten text tokens to "soften" a surface.
4. **One brand hue.** There is exactly one brand (indigo). Do not introduce a
   second accent without an accepted ADR — the stack is one-component-per-function.
5. **No raw hex in components.** Components reference tokens (`var(--ds-*)`) or
   the typed `colors` object from `src/tokens/index.ts`. A literal hex in a
   component or story is a defect.

## Theming

Light theme is the default (`:root`). Dark theme is selected with
`[data-theme="dark"]` and overrides **only** the surface, border, and text
tokens — brand and semantic hues stay constant so state colors remain
recognizable across themes. A theme swap must never require component changes.

## Color-blind safety

Semantic states are never conveyed by hue alone. Pair every semantic color with
an icon, label, or shape (e.g. danger shows an error icon/text, not just red).
The ramps are chosen to remain distinguishable under deuteranopia/protanopia.
