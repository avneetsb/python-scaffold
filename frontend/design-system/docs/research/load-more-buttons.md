# Research: load more buttons (an explicit button that fetches the next page of items)

Bead: scaffold-rx1.4.7.18 (catalog component Load more buttons). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

NN/g infinite scrolling (https://www.nngroup.com/articles/infinite-scrolling-tips/):

- "One variant requires the user to explicitly press a Load More or See More button to see more content added to the bottom of a page."
- "For some, pagination or a Load More button will be a better solution."

GOV.UK Design System pagination (https://design-system.service.gov.uk/components/pagination/):

- "Avoid using the 'infinite scroll' technique to automatically load content when the user approaches the bottom of the page."

WCAG 2.2 Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html):

- "In content implemented using markup languages, status messages can be programmatically determined through role or properties"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "The size of the target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. Load more gives the reader control of each request. The NN/g article names the explicit button as the variant that keeps
   the footer reachable, and the GOV.UK guidance rejects automatic loading for keyboard users.
2. While a page loads the button is disabled, reads "Loading…" and sets `aria-busy`, so a second request cannot start.
3. When nothing is left the button is removed; the list then ends. The reader is not left with a dead control.
4. A failed request shows "Could not load more." with `role="alert"`, and the button stays so the reader can try again.
5. The button is at least 44 by 44 CSS pixels.

## Keyboard contract

- Tab reaches the button after the list. Enter or Space loads the next page (native button behaviour).
- While loading the button is disabled and keeps focus position; it is not removed.

## Responsive behaviour

Root is an inline-size container named `loadmore`. Below md the button spans the container width; from md it has a 176px
minimum width and is centred, so it does not stretch across a wide list.

## Dark-theme token mapping

The button uses the brand-600 fill with a neutral-0 label and a brand-700 hover; the disabled state uses `--ds-text-subtle`
on `--ds-surface-muted`. Error text uses the danger-600 hue, constant across themes. Contrast per token pair in dark theme
is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the button keeps its
full-width layout. Cross-engine behaviour of `aria-busy` is not checked in this record;
it belongs to the scaffold-rx1.2.16 pass. Chrome, Safari and Firefox were not run in a browser here.

## Comparable systems surveyed

- GOV.UK Design System pagination (https://design-system.service.gov.uk/components/pagination/): learned, not used.
- Carbon Design System pagination (https://carbondesignsystem.com/components/pagination/usage/): learned, not used.
- Primer pagination (https://primer.style/product/components/pagination/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

An explicit button over automatic loading, because it keeps the footer reachable and gives the reader control. The
component is the default for lists that the infinite scroll record does not cover.

## Gaps (named, not closed)

- Retry is by pressing the same button; there is no separate retry control and no backoff.
- The component does not render the items; the caller appends them in `loadPage`.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
