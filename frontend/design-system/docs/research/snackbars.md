# Research: snackbars (timed status message, polite announcement, empty message shows nothing, container query)

Bead: scaffold-rx1.4.8.2 (catalog component Snackbars). Retrieved 2026-12-13: three pages fetched; each quoted line was
checked against the fetched text (W3C ARIA 1.2, WCAG 2.2 Timing Adjustable, WCAG 2.2 Status Messages).

## Sources and quotes

W3C ARIA 1.2, live region roles (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines
checked):

- `status`: a live region "whose content is advisory information for the user but is not important enough to justify an
  alert".

WCAG 2.2 Understanding SC 4.1.3 Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html;
fetched 2026-12-13, quoted lines checked):

- "When appropriate roles or properties are assigned to status messages, the new content is spoken by screen readers in
  such a way as to assist blind and low vision users."

WCAG 2.2 Understanding SC 2.2.1 Timing Adjustable (https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html;
fetched 2026-12-13, quoted lines checked):

- "Let users turn off, adjust, or extend time limits."

## Findings and decision

1. A snackbar confirms a completed action, so it is advisory: a polite `status` region (ARIA 1.2). The message text is the
   only content inside the region, so the announced text matches the visible text (WCAG 4.1.3).
2. The message dismisses itself after `timeoutMs` and the host is told through `onDismiss`. The timer runs from mount
   and is cleared on unmount.
3. An empty or blank message renders nothing, so no empty status region is announced.
4. Because a snackbar times out, a host that needs more time must set `timeoutMs`; the preset does not pause the timer
   (WCAG 2.2.1 names the user's ability to turn off, adjust or extend a time limit, which the host controls through the
   prop).
5. The container query widens the snackbar to a fixed 480 px centred band at the md breakpoint (640 px).

## Conflict and choice

- A timed message versus a persistent message: the snackbar is short-lived by design; the timed dismissal stays with the
  preset so the host does not have to build it. Choice: keep the timer, and expose its length as `timeoutMs`.
- Focus: a snackbar does not take focus, because it is advisory (ARIA 1.2 status versus alert).

## Comparable systems surveyed

- W3C ARIA 1.2, WCAG 2.2 SC 4.1.3 and SC 2.2.1 (all fetched). The Material 3 snackbar accessibility page was fetched but
  rendered no text, so it is not cited.

## Applicable states

- Default: the message is shown and then dismisses after its timeout.
- Empty: a blank message renders nothing.
- Disabled, invalid, loading, error: not applicable; a snackbar has no input and reports a result, and errors use the
  inline alert banner.

## Gaps (named, not closed)

- No pause on hover or focus is implemented; the timer runs from mount.
- No action button is provided; a snackbar with an undo action is not part of this preset.
- Timing and motion across engines are verified in the cross-engine pass (scaffold-rx1.2.16), not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
