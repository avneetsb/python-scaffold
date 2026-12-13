# Research: skeleton screens (static placeholder lines, busy status, bounded line count, container query)

Bead: scaffold-rx1.4.8.12 (catalog component Skeleton screens). Retrieved 2026-12-13: two pages fetched; each quoted line
was checked against the fetched text (NN/g Skeleton Screens 101, W3C ARIA 1.2).

## Sources and quotes

NN/g Skeleton Screens 101 (https://www.nngroup.com/articles/skeleton-screens/; fetched 2026-12-13, quoted lines checked):

- "A skeleton screen is used as a placeholder for a loading page."
- "Skeleton screens help the user understand that the page is loading, while also communicating what the page will look
  like."
- "Skeleton screens should be used with a wait time that's under 10 seconds."
- "animations of this sort can potentially be distracting" (of animated skeleton screens)
- "Spinners are typically best used on a single module, like a video or a card which is on a dashboard."

W3C ARIA 1.2, status role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `status`: a live region "whose content is advisory information for the user but is not important enough to justify an
  alert".

## Findings and decision

1. A skeleton screen holds the place of content that is loading and shows its shape, so the user sees what the page will
   look like (NN/g). It is for a wait under about 10 seconds; a longer wait calls for a progress bar.
2. The placeholder is a `status` region with `aria-busy="true"` and the name "Loading content", so the busy state is
   announced once and is not a live alert (ARIA 1.2).
3. The default is static, not animated. NN/g notes that animated skeleton screens can be distracting, so motion is left
   to the host's choice; the reduced-motion rule is not needed because there is no animation to stop.
4. The line count is bounded to 1 to 12 (`skeletonLines`), and a request for zero lines shows one line, so the status is
   never blank.
5. The last line is shorter (60% width), a shape that reads as a paragraph and not as a block.
6. The md container breakpoint (640 px) increases the gap between lines.

## Conflict and choice

- Static versus animated: static is chosen as the default, because NN/g flags animation as possibly distracting. The
  shimmer preset is the animated variant for a card.
- Skeleton versus spinner: a skeleton shows the page structure for a full view; a spinner suits a single module (NN/g).

## Comparable systems surveyed

- NN/g Skeleton Screens 101 (fetched), W3C ARIA 1.2 (fetched).

## Applicable states

- Default: the placeholder lines with the busy status.
- Count: the requested count, bounded to 1 to 12.
- Single line: one line, used for a short wait.
- Empty request: zero lines shows one line.
- Disabled, invalid, error: not applicable; a skeleton has no input and reports no result. A failed load uses the error
  page or the inline alert banner.

## Gaps (named, not closed)

- The lines do not mirror the real content's widths; the host chooses the count, not the real layout.
- Animation is not provided here; the shimmer preset is the animated variant.
- Layout and contrast of the placeholder blocks in both themes are verified in the contrast pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
