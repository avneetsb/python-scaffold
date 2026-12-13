# Research: infinite scroll triggers (a sentinel that asks for the next page as the reader nears the end)

Bead: scaffold-rx1.4.7.17 (catalog component Infinite scroll triggers). Retrieved 2026-12-12: each page below was fetched
in full with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

NN/g infinite scrolling (https://www.nngroup.com/articles/infinite-scrolling-tips/):

- "Infinite scrolling minimizes interaction costs and increases user engagement, but it isn’t a good fit for every website."
- "Infinite scrolling (without a Load More button) can make it impossible to access the footer of a website ."
- "On some pages that use infinite scrolling without a Load More button, there can be an illusion of completeness"

GOV.UK Design System pagination (https://design-system.service.gov.uk/components/pagination/):

- "Avoid using the 'infinite scroll' technique to automatically load content when the user approaches the bottom of the page."

WCAG 2.2 Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html):

- "In content implemented using markup languages, status messages can be programmatically determined through role or properties"

MDN aria-live attribute (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live):

- "The global aria-live attribute indicates that an element will be updated"

## Findings and decision

1. The GOV.UK guidance is to avoid loading content automatically at the bottom of the page, because keyboard users cannot
   reach the footer while it keeps loading. The NN/g article says the same about the footer.
2. The component therefore loads the next page only when the reader is within a threshold of the end, and it reports the
   request once; it does not keep loading past the end, and a caller can stop it with `hasMore`.
3. The sentinel is a `role="status"` live region with `aria-live="polite"`. Loading, the end of the list and errors are
   announced without moving focus, as WCAG status messages require.
4. The reader keeps a way to the footer: the trigger never traps scroll, and the caller places the footer after the list.
5. Empty (no items and nothing more) says "Nothing to show yet."; errors are announced with `role="alert"`.

## Keyboard contract

No keys are captured. Keyboard users reach the list by Tab and the footer after the list; loading is announced, not
focused.

## Responsive behaviour

Root is an inline-size container named `infinitescroll`. The status line has a 44px minimum block size at every width; from md
its text uses the md text size and is centred. The threshold is a logical pixel distance and does not depend on the container width.

## Dark-theme token mapping

The status text uses `--ds-text-muted` and the error text uses the danger-600 hue, which is constant across themes. The
surface is inherited. Contrast per token pair in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). IntersectionObserver is the usual way to
detect the sentinel; caniuse lists "✅ 58 - 64 : Supported" for Chrome. This component uses the scroll position passed in
as props, so it does not depend on IntersectionObserver. Chrome, Safari and Firefox were not run in a browser here.

## Comparable systems surveyed

- GOV.UK Design System pagination (https://design-system.service.gov.uk/components/pagination/): learned, not used.
- Carbon Design System pagination (https://carbondesignsystem.com/components/pagination/usage/): learned, not used.
- Primer pagination (https://primer.style/product/components/pagination/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Position comes from props, not from a DOM observer. The decision logic is a pure function that is tested without a
browser, and the caller decides how scroll position is measured. This keeps the component free of runtime dependencies.

## Gaps (named, not closed)

- The component does not measure scroll itself; a caller passes scroll position, viewport and total height.
- A "stop" control that switches to a Load More button after N pages is not implemented; see the load more record.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
