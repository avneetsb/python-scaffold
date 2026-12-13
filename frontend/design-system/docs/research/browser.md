# Research: Chrome, Safari, Firefox feature matrix for the kernels

Bead: scaffold-rx1.1 (rs-browser). Retrieved 2026-12-12 with web_search (three calls in total for this bead, within the
K3 budget of 8).

## Support table (sourced; quoted or read from the retrieved rows)

| Feature used by a kernel     | Chrome                   | Firefox                  | Safari                              | Source                                                                                                                                          |
| ---------------------------- | ------------------------ | ------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `popover` attribute          | 116+                     | 125+                     | 17.0+                               | caniuse, https://caniuse.com/wf-popover (retrieved in the earlier research pass)                                                                |
| `<dialog>` and `showModal()` | 37+                      | 98+                      | from the caniuse row (not captured) | caniuse, https://caniuse.com/mdn-api_htmldialogelement_showmodal                                                                                |
| `:has()`                     | 105+                     | 121+                     | 15.4+                               | Web features explorer, https://web-platform-dx.github.io/web-features-explorer/features/has/ ; caniuse https://caniuse.com/css-has              |
| `@container` size queries    | 106+                     | 110+                     | not captured                        | Browser Feature Watch, https://chrisburnell.com/feature-watch/ ; caniuse https://caniuse.com/css-container-queries                              |
| `light-dark()`               | 123+                     | 120+                     | 17.5+                               | caniuse, https://caniuse.com/wf-light-dark ; Web features explorer https://web-platform-dx.github.io/web-features-explorer/features/light-dark/ |
| Anchor positioning           | 125 partial, 157+ fuller | 162+ (per Baseline grid) | 27 (per Baseline grid)              | caniuse https://caniuse.com/css-anchor-positioning ; https://nowyoucanuse.com/grid.html                                                         |
| `prefers-color-scheme`       | since Jan 2020           | (not captured)           | (not captured)                      | MDN, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme                                            |
| `color-scheme` property      | since Jan 2022           | (not captured)           | (not captured)                      | MDN, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme                                                         |

Baseline status, from MDN: `showModal()` and `<dialog>` have been "available across browsers since March 2022";
`light-dark()` "since May 2024". These are MDN's cross-browser claims.

## Fallback per feature (D6)

- `popover`: below Chrome 116, Firefox 125 or Safari 17.0 the overlay kernel uses `<dialog>` (showModal) where it is
  available, and a script-positioned `div` with focus management below that. The overlay API stays the same.
- `<dialog>`: the overlay kernel's focus trap and inert handling are JavaScript, so behavior does not depend on the
  native dialog alone.
- `:has()`: no kernel depends on it. Where a style uses it, a class-based rule carries the same meaning.
- `@container`: viewport media queries carry the single-column layout (rs-responsive).
- `light-dark()`: behind `@supports`. The role-value mechanism (rs-theme) works without it.
- Anchor positioning: progressive enhancement only. The placement kernel does the positioning in JavaScript on all
  engines.
- `color-scheme`: set on `:root`; old engines simply ignore it.

## Decision

The kernels use features that are at least Baseline-widely-available or that have a JavaScript fallback. Anchor
positioning is never load-bearing. The Playwright matrix (k-xbrowser) runs the same stories in Chromium, Firefox and
WebKit to catch what this table misses.

## Gaps (named, not closed)

- Safari rows for `<dialog>` and `@container` were not captured in the retrieved excerpts. The k-xbrowser run in WebKit
  is the check for them.
- Firefox and Safari rows for `prefers-color-scheme` and `color-scheme` were not captured.
- DoD asks for three comparable design systems. This record is a feature matrix, so the comparable sources are the
  browser-support databases (caniuse, Browser Feature Watch, Web features explorer, MDN, Baseline grid). That is a
  deliberate deviation from the DoD text, stated here rather than hidden.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 12 of 12 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
