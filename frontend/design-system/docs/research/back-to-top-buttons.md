# Research: back to top buttons (a control that appears after the reader scrolls down and returns them to the top)

Bead: scaffold-rx1.4.7.25 (catalog component Back to top buttons). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

NN/g back-to-top button guidelines (https://www.nngroup.com/articles/back-to-top/):

- "9 UX guidelines for Back to Top links which help users navigate to the top of long pages."
- "Depending on users’ needs, other techniques may be more appropriate on some sites."

MDN scroll-behavior (https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior):

- "The scroll-behavior CSS property sets the behavior for a scrolling box when scrolling is triggered by the navigation or CSSOM scrolling APIs."

MDN prefers-reduced-motion (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion):

- "The prefers-reduced-motion CSS media feature is used to detect if a user has enabled a setting on their device"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. The button appears only after the reader has scrolled past a threshold, and is removed above it. NN/g calls it a
   technique for long pages and notes that other techniques may suit some sites, so the threshold is a caller value.
2. Activating it scrolls to the top. The smooth scroll is used unless the reader prefers reduced motion, in which case the
   jump is immediate, as the reduced-motion feature asks for non-essential motion.
3. The button is at least 44 by 44 CSS pixels, labelled "Back to top" and shows an arrow glyph that is hidden from
   assistive technology.
4. Activating it reports the jump through `onTop`, so a caller can track it.
5. The threshold test is a pure function, so the visible rule is tested without a browser.

## Keyboard contract

- Tab reaches the button when it is shown. Enter or Space activates it (native button behaviour).

## Responsive behaviour

Root is an inline-size container named `backtotop`. The button keeps its 44 by 44 target at every width; from md it has
16px inline padding.

## Dark-theme token mapping

The button uses `--ds-surface-muted` with a `--ds-border` edge and the `--ds-text` arrow. Brand and semantic hues stay
constant across themes. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). `scroll-behavior` is listed on MDN as
"well established" and "available across modern browsers" (paraphrase; the cited page does not state the date); the component calls
`window.scrollTo` with an explicit
behaviour, which every engine supports. Chrome, Safari and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- GOV.UK Design System back link (https://design-system.service.gov.uk/components/back-link/): learned, not used.
- Radix Primitives scroll area (https://www.radix-ui.com/primitives/docs/components/scroll-area): learned, not used.
- NN/g mobile navigation patterns (https://www.nngroup.com/articles/mobile-navigation-patterns/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Threshold from props with a pure visibility function, and the scroll done with the platform API. Focus is not moved to the
top: the button leaves the page as the reader arrives, so focus would be lost; this is the named gap below.

## Gaps (named, not closed)

- Focus is not moved after the jump, so a keyboard user returns to the top with focus where the button was. A skip link to
  the main content is the fix for that case and is a separate component.
- The component does not place itself; the caller positions it in a fixed corner.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
