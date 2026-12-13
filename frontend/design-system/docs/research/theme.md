# Research: light/dark token architecture, prefers-color-scheme, contrast ratios

Bead: scaffold-rx1.1 (rs-theme). Retrieved 2026-12-12 with web_search (3 queries in one call, then 3 queries in a second
call; within the K3 budget of 8).

## Sources and quotes

Contrast (primary source, W3C):

- WCAG 2.2, SC 1.4.3 Contrast (Minimum), https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum: "The visual
  presentation of text and images of text has a contrast ratio of at least 4.5:1, except for the following: Large Text :
  Large-scale text and images of large-scale text have a contrast ratio of at least 3:1".
- WCAG 2.2, SC 1.4.11 Non-text Contrast, https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast: "The visual
  presentation of the following have a contrast ratio of at least 3:1 against adjacent color(s): User Interface
  Components".

Platform (MDN):

- prefers-color-scheme, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme:
  "The `prefers-color-scheme` CSS media feature is used to detect if a user has requested light or dark color themes."
  Marked Baseline widely available, "since January 2020".
- color-scheme, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme: "The `color-scheme`
  CSS property allows an element to indicate which color schemes it can comfortably be rendered in. User agents change
  the following aspects of the UI chrome to match the used color scheme".
- light-dark(), https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark: "To enable
  support for the `light-dark()` CSS function, the `color-scheme` must have a value of `light dark`, usually set on the
  `:root` pseudo-class."
- MDN issue on color-scheme triggering the media query, https://github.com/mdn/content/issues/35738: the behavior works
  "only if there is no `prefers-color-scheme: light` media query" (a known ordering trap).

Practice (web.dev):

- light-dark(), https://web.dev/articles/light-dark: "If the used color scheme is `light` or unknown then the computed
  value of the first value gets returned."
- Building a color scheme, https://web.dev/articles/building/a-color-scheme: "Users will generally be in the dark while
  using this theme, so test in the dark." and "Colors should desaturate as to not vibrate on the screen due to being
  over-intense."

Comparable design systems (learned, not used):

- Primer (GitHub), https://www.primer.style/product/getting-started/foundations/color-usage/: "GitHub's UI offers two
  color modes, `light` and `dark`. Primer supports both color modes across nine themes." and "Every pattern in Primer is
  built to work across all color modes out of the box."; token build config
  https://github.com/primer/primitives/blob/main/scripts/themes.config.ts builds one theme file per mode from shared
  source globs.
- Carbon (IBM), https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview: "Tokens are universal
  and never change across themes" and "Carbon provides four themes" (white, g10, g90, g100);
  https://www.carbondesignsystem.com/building-blocks/foundations/color/overview: "Carbon uses tokens and themes to
  manage color. Tokens are role-based, and themes specify the color values that serve those roles in the UI."
- Material 3, https://m3.material.io/styles/color/roles: "Baseline is the default static color scheme for Material
  products. It includes colors for both light and dark themes." and
  https://m3.material.io/blog/tone-based-surface-color-m3: "New surface color roles offer more flexibility for large
  screens and rich color features".

## Findings and decision

1. Role-based tokens (Carbon, Material 3): a token names a role (background, text, border, surface), and a theme assigns
   values to roles. Components use roles only. This matches COLOR_GUIDELINES (brand and semantic hues constant;
   surfaces, borders and text flip).
2. Theme switch: light is the default on `:root`. Dark is `[data-theme="dark"]`. With no explicit choice,
   `prefers-color-scheme: dark` applies the dark role values (MDN). Set `color-scheme: light dark` on `:root` so browser
   chrome (scrollbars, form controls) follows the theme (MDN color-scheme).
3. Contrast gates: text 4.5:1, large text and UI components 3:1 (WCAG 1.4.3, 1.4.11). The contrast test in the k-theme
   kernel checks every role pair the catalog uses.
4. Dark palette: desaturate the brand and semantic hues on dark surfaces (web.dev), and test in dark conditions.
5. `light-dark()` is optional progressive enhancement behind `@supports`, not the mechanism. The role-value mechanism
   works without it (MDN light-dark requires `color-scheme` set on `:root`).

## Gaps (named, not closed)

- Safari and Firefox support for `light-dark()` and for `color-scheme` was not checked in this bead. That belongs to
  rs-browser (scaffold-rx1.1), which owns browser feature rows.
- No contrast ratios were computed for specific token pairs. That is the k-theme kernel test, not this research step.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 14 of 14 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
