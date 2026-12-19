# Style guide

The common style language for the UI. The authoritative source is the
design-system package; this page is the summary.

## Source of truth

- **Design tokens:** `frontend/design-system/src/tokens/` (CSS custom
  properties + a typed TS mirror).
- **Style language:** `frontend/design-system/docs/STYLE_LANGUAGE.md`.
- **Color guidelines:** `frontend/design-system/docs/COLOR_GUIDELINES.md`.
- **Component catalog:** the design-system catalog (231 components, 9 tranche-7 placeholders; see
  the tranche plan). Build the Storybook with `pnpm --filter @scaffold/design-system storybook:build`.

## Principles

1. **Tokens first.** Every visual value comes from a token; components never
   hard-code a hex, pixel, or font size.
2. **One brand hue.** Indigo is the only brand color. A second accent needs an
   [RFC](../rfc/RFC.md).
3. **Semantic over decorative.** State (error/success/warning/info) uses the
   semantic scale, never brand or neutral.
4. **Variants are closed enums.** `variant` and `size` are fixed sets; adding a
   variant is a design decision.
5. **Accessibility is structural.** Correct roles, labels, visible focus, and
   `aria-*` state — not bolted on.

## Typography, spacing, radius, shadow, motion

All on token scales (4px spacing base; `xs…2xl` type scale; `sm/md/lg/full`
radius; subtle shadows; 120/200ms motion). See the design-system
STYLE_LANGUAGE.md for the full tables.

## Dark mode

A token override (`[data-theme="dark"]`), never a component branch — components
theme automatically because they consume tokens.
