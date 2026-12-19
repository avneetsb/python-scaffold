# Style language

The common style language every component composes from. All values live in
[`src/tokens/tokens.css`](../src/tokens/tokens.css) as CSS custom properties and
are mirrored for JavaScript in [`src/tokens/index.ts`](../src/tokens/index.ts).

## Typography

- **Family:** `--ds-font-sans` (Inter + system fallback) for UI; `--ds-font-mono`
  for code, IDs, and tabular figures.
- **Scale:** `--ds-text-xs … 2xl` (0.75rem → 1.5rem). Pick the nearest step; do
  not invent intermediate sizes.
- **Weight:** `regular (400)`, `medium (500)`, `semibold (600)`, `bold (700)`.
  Semibold is the default for titles/labels; regular for body.
- **Leading:** `tight (1.25)` for headings, `normal (1.5)` for body.

The `Text` primitive exposes the scale (`size`, `weight`, `tone`) so typography
is always token-driven.

## Spacing

A 4px base scale: `--ds-space-1 … 8` (0.25rem → 4rem). Use spacing tokens for
every margin, padding, and gap. Never hard-code pixel values. Adjacent elements
snap to the scale (e.g. `space-2` between a label and its field, `space-4`
inside a card).

## Radius, shadow, motion

- **Radius:** `sm/md/lg/full`. Cards and surfaces use `lg`; inputs and buttons
  use `md`; pills/badges use `full`.
- **Shadow:** `sm` (resting surfaces), `md` (raised/hover), `lg` (overlays,
  popovers, modals). Shadows are subtle by design — depth, not decoration.
- **Motion:** `fast (120ms)` for micro-interactions (hover, focus), `base
(200ms)` for state changes. Respect `prefers-reduced-motion` by keeping
  transitions short and non-essential.

## Component composition

1. **Tokens first.** A component's visual identity is expressed entirely through
   tokens. `DsSurface` (the shared catalog base) and the primitives (`Button`,
   `Input`, `Text`) demonstrate the pattern: class names map to token-backed CSS
   in [`src/styles/base.css`](../src/styles/base.css).
2. **Variants are enums.** `variant` (`primary | secondary | ghost | danger`)
   and `size` (`sm | md | lg`) are closed sets. Adding a variant is a design
   decision, not a per-component free-for-all.
3. **State via data attributes.** Components expose `data-component`,
   `data-variant`, `data-size`, and `aria-disabled` so styling and testing hook
   into stable selectors, not class-name internals.
4. **Accessibility is structural.** Interactive primitives carry correct roles,
   labels (`Input` derives an `id`/`htmlFor` pair), and `aria-*` state. Focus is
   always visible (`:focus` outline from the brand ramp).

## Dark mode

Dark mode is a token override (`[data-theme="dark"]`), never a component
branch. Because components consume tokens, they theme automatically. See
[COLOR_GUIDELINES.md](./COLOR_GUIDELINES.md#theming) for which tokens flip.

## Utility classes, charts, and interaction patterns

The catalog presets do not use Tailwind. Layout and spacing come from the `ds-` utility classes in
[`src/styles/base.css`](../src/styles/base.css) (`ds-flex`, `ds-gap-2`, `ds-card`, `ds-skeleton`, and so on). Each
utility reads a design token, so a theme change flows through without touching presets. The build concatenates
`tokens.css` and `base.css` into `dist/design-system.css`, which the `@scaffold/design-system/styles.css` export names.

Chart series colours come from the chart tokens (`--ds-color-chart-1` to `-8`, mirrored as `colors.chart`). The
palette is the Okabe-Ito set, chosen so that adjacent series stay distinguishable under the common colour-vision
deficiencies. Bar and single-series line charts label each value directly, and pie and donut slices label themselves
when they are wide enough to hold the text. A legend is not needed for these charts.

Interactive presets follow the WAI-ARIA Authoring Practices patterns:

- **Tabs:** a tablist with roving focus, and each tab controls its panel (`aria-controls`, `aria-labelledby`).
- **Dialogs and sheets:** focus moves into the panel on open, Tab stays inside it, and focus returns to the trigger on
  close. Escape dismisses the panel.
- **Combobox and command palette:** ArrowDown and ArrowUp move a highlighted option announced through
  `aria-activedescendant`, Enter chooses it, and Escape closes the list.
- **Menus:** focus moves to the first enabled item on open, arrow keys and Home and End move between items, and focus
  returns to the trigger when the menu closes. Disabled items are skipped.

Every list-style preset states its empty case in words (for example "No filters applied." or "No recent activity.")
instead of rendering an empty container. Presets with options hide their controls when there is nothing to choose.
