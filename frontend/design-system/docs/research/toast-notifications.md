# Research: toast notifications (polite status region, dismiss control, 44 px targets, container query)

Bead: scaffold-rx1.4.8.1 (catalog component Toast notifications). Retrieved 2026-12-13: three pages fetched; each quoted line was
checked against the fetched text (W3C ARIA 1.2, W3C APG alert pattern, GOV.UK notification banner).

## Sources and quotes

W3C ARIA 1.2, live region roles (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `status`: a live region "whose content is advisory information for the user but is not important enough to justify an
  alert".
- `alert`: "A type of live region with important, and usually time-sensitive, information."

W3C APG alert pattern (https://www.w3.org/WAI/ARIA/apg/patterns/alert/; fetched 2026-12-13, quoted lines checked):

- "Because alerts are intended to provide important and potentially time-sensitive information without interfering with
  the user's ability to continue working, it is crucial they do not affect keyboard focus."

GOV.UK notification banner (https://design-system.service.gov.uk/components/notification-banner/; fetched 2026-12-13, quoted lines checked):

- "You can also use a notification banner to tell the user about the outcome of something they've just done - but they
  have not finished the current journey, so it does not make sense to use a..."
- Success banners carry a text heading: "use headings like 'Success' - so that you're not relying on colour alone to
  convey meaning".

## Findings and decision

1. A toast reports the outcome of an action the user has just taken (GOV.UK), so it is advisory: a polite `status` live
   region, not an `alert` (ARIA 1.2). Focus is not moved to a toast (APG alert pattern).
2. Each message keeps its own dismiss control with the message text in its name, so the control is unambiguous when
   several toasts are stacked.
3. The dismissal is reported to the caller with the message id, so the host can remove its own state.
4. The live region stays mounted when no toasts are present (`data-empty="true"`), so later messages are announced.
5. Dismiss targets are at least 44 by 44 px. The stack is a column in narrow containers and wraps into rows at the md
   container breakpoint (640 px), using the container-query rule from the responsive kernel.
6. Colour is not the only cue: each toast carries its text, not a colour-only state (GOV.UK, success heading rule).

## Conflict and choice

- `status` versus `alert` for a toast: the message is advisory and time-limited, so `status` is used. Choice: `status`,
  because the ARIA 1.2 definition of `alert` is "important, and usually time-sensitive" information and a toast does not
  require the user's immediate attention.
- Auto-dismiss timing: the Snackbars preset owns the timed dismissal. Choice: toasts stay until dismissed by the user or
  the host, so no timer is hidden in this preset.

## Comparable systems surveyed

- W3C ARIA 1.2, W3C APG alert pattern, GOV.UK notification banner (all fetched; quoted lines checked against the text).

## Applicable states

- Default: two messages, each dismissible.
- Empty: no messages; the live region is mounted with `data-empty="true"` and no toast items.
- Disabled and invalid: not applicable, because a toast has no input.
- Loading and error: not applicable as states of this surface; error messages use the inline alert banner.

## Gaps (named, not closed)

- Hover and focus pause of an auto-dismiss timer is not implemented; no timer exists in this preset.
- The rendered stacking and motion are verified in the cross-engine pass (scaffold-rx1.2.16), not in jsdom.
- The container query is a width check on the stack layout; no screen-reader test runs in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
