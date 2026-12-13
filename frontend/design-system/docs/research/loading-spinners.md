# Research: loading spinners (busy status with a visible label, nothing when idle, reduced-motion stop, container query)

Bead: scaffold-rx1.4.8.11 (catalog component Loading spinners). Retrieved 2026-12-13: three pages fetched; each quoted
line was checked against the fetched text (NN/g Skeleton Screens 101, W3C ARIA 1.2, WCAG 2.2 Pause, Stop, Hide).

## Sources and quotes

NN/g Skeleton Screens 101 (https://www.nngroup.com/articles/skeleton-screens/; fetched 2026-12-13, quoted lines checked):

- "Spinners or wait animations provide feedback to users that the system is working but don't give any indication on how
  long users will have to wait; therefore, they are best used when the page takes 2–10 seconds to load."
- "Spinners are typically best used on a single module, like a video or a card which is on a dashboard."

W3C ARIA 1.2, status role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `status`: a live region "whose content is advisory information for the user but is not important enough to justify an
  alert".

WCAG 2.2 Understanding SC 2.2.2 Pause, Stop, Hide (https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html;
fetched 2026-12-13, quoted lines checked):

- The criterion covers moving content that "lasts more than five seconds, and (3) is presented in parallel with other
  content".

## Findings and decision

1. A spinner gives feedback that work is under way when no duration is known. NN/g puts it best for a wait of 2 to 10
   seconds, and for a single module rather than a whole page.
2. The busy state is a `status` region with `aria-busy="true"` and an accessible name equal to the label ("Loading" by
   default), so assistive technology hears what is loading. The status is advisory, not an alert.
3. The label is shown as visible text beside the ring, so the wait is not conveyed by motion alone.
4. When not busy the component renders nothing, so no empty status is announced.
5. The ring turns at 20 px, or 32 px from the md breakpoint (640 px) of the container. Under `prefers-reduced-motion`
   the ring stops; the visible label remains.
6. Longer waits (more than 10 seconds) call for a progress bar or a skeleton screen, not a spinner (NN/g).

## Conflict and choice

- A spinner versus a skeleton screen: a spinner for a single module, a skeleton for a page that shows its structure (NN/g).
  This preset is the single-module case.
- Label visible versus screen-reader only: the label is visible, since the wait must be readable without motion.

## Comparable systems surveyed

- NN/g Skeleton Screens 101 (fetched), W3C ARIA 1.2 (fetched), WCAG 2.2 SC 2.2.2 (fetched).

## Applicable states

- Busy: the ring and the label are shown; the status is busy.
- Idle: nothing is rendered.
- Reduced motion: the ring is still, the label stays.
- Disabled, invalid: not applicable; the spinner is not an input.
- Error: not applicable; a failed load reports through the inline alert banner.

## Gaps (named, not closed)

- WCAG 2.2.2 applies to moving content that lasts more than five seconds and runs in parallel with other content. This
  preset does not provide a pause or stop control. A host that keeps a spinner running that long beside other moving
  content must decide whether it needs one; this is not decided here.
- Ring motion across engines and under real reduced-motion settings is verified in the cross-engine pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
