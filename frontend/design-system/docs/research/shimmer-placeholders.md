# Research: shimmer placeholders (animated card placeholder, busy status, reduced-motion stop, container query)

Bead: scaffold-rx1.4.8.13 (catalog component Shimmer placeholders). Retrieved 2026-12-13: two pages fetched; each quoted
line was checked against the fetched text (NN/g Skeleton Screens 101, W3C ARIA 1.2).

## Sources and quotes

NN/g Skeleton Screens 101 (https://www.nngroup.com/articles/skeleton-screens/; fetched 2026-12-13, quoted lines checked):

- "DoorDash uses a short, animated skeleton screen in the form of a shimmer that moves from left to right."
- "animations of this sort can potentially be distracting" (of animated skeleton screens)

W3C ARIA 1.2, status role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `status`: a live region "whose content is advisory information for the user but is not important enough to justify an
  alert".

## Findings and decision

1. A shimmer is the animated form of a skeleton screen, used to hold the place of a card while it loads (NN/g, which
   gives a short shimmer as an example). It is a placeholder for a wait under about 10 seconds.
2. NN/g notes that animation can be distracting, so the motion is the shared skeleton pulse from the kernel stylesheet
   (`ds-skeleton`), which the stylesheet turns off under `prefers-reduced-motion`. No new keyframes are added here.
3. The placeholder is a `status` region with `aria-busy="true"` and an accessible name ("Loading card" by default), so
   the busy state is announced once and is advisory, not an alert (ARIA 1.2).
4. The block count is bounded to 1 to 8 (`shimmerBlocks`), and a request for zero blocks shows one block.
5. The md container breakpoint (640 px) lays the blocks out in a row, so a card placeholder reads like the card row.

## Conflict and choice

- Animated shimmer versus static skeleton: the shimmer suits a card placeholder that is short-lived; the static skeleton
  (the skeleton screens preset) is the default for a page. NN/g's animation caveat is met by the reduced-motion stop.
- The shimmer uses the shared pulse rather than a sliding gradient, so one motion rule applies to every placeholder in
  the stylesheet; a sliding gradient is not added.

## Comparable systems surveyed

- NN/g Skeleton Screens 101 (fetched), W3C ARIA 1.2 (fetched).

## Applicable states

- Default: three blocks in a card layout, announced as busy.
- Count: bounded to 1 to 8.
- Single block: one block.
- Empty request: zero blocks shows one block.
- Reduced motion: the pulse stops, the blocks remain.
- Disabled, invalid, error: not applicable; a placeholder has no input and reports no result.

## Gaps (named, not closed)

- The shimmer is a pulse, not a moving highlight; the sliding highlight that NN/g describes is not implemented here.
- The pulse rate and contrast of the blocks in both themes are verified in the contrast and cross-engine passes, not in
  jsdom.
- The reduced-motion stop lives in the shared stylesheet (`base.css`), so this preset's test checks the class, not the
  media query.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
