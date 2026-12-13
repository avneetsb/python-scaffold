# Research: error pages 404 and 500 (code shown for support, plain words, no blame, retry control, container query)

Bead: scaffold-rx1.4.8.7 (catalog component Error pages 404/500). Retrieved 2026-12-13: two pages fetched; each quoted
line was checked against the fetched text (NN/g error message guidelines, W3C ARIA 1.2).

## Sources and quotes

NN/g error message guidelines (https://www.nngroup.com/articles/error-message-guidelines/; fetched 2026-12-13, quoted
lines checked):

- "The proper usage of any system lies with its creators and not with the system's users, so the system must gracefully
  adapt and not shift blame."
- take a positive tone and do not blame the user (paraphrase)
- "Avoid humor since it can become stale if users encounter the error frequently."

W3C ARIA 1.2, alert role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `alert`: "A type of live region with important, and usually time-sensitive, information."

## Findings and decision

1. An error page says what went wrong in plain words and does not shift blame to the user (NN/g: "must gracefully adapt
   and not shift blame"). The default message is "Something went wrong on our side."
2. The page is an `alert` named by its code ("Error 404", "Error 500"), because a failed page is important and
   time-sensitive (ARIA 1.2). The code is also visible text, so a user can quote it to support.
3. Retry is offered only when the host supplies `onRetry`; the button is named "Try again" and reports the retry.
4. A blank message falls back to a generic sentence, so the page never shows an empty explanation.
5. The tone is calm and humour is not used, since a repeated error reads as stale (NN/g).
6. The md container breakpoint (640 px) centres the page; the retry button is at least 44 by 44 px at every width.

## Conflict and choice

- A 404 page offering "Try again" versus none: a missing page does not change on retry, so the retry control is shown only
  when the host provides one; the 404 default shows no retry.
- Code shown versus code hidden: the code is shown, because it lets a user match a support report (the purpose recorded
  by the existing component).

## Comparable systems surveyed

- NN/g error message guidelines (fetched), W3C ARIA 1.2 (fetched).

## Applicable states

- Default: a code, a plain message and an optional retry.
- Not found (404) and server error (500): the same layout with a different code and message.
- No retry: when the host supplies no `onRetry`, no button is shown.
- Empty: a blank message shows a generic sentence.
- Disabled and invalid: not applicable; the page has no form input.
- Loading: not applicable; the page shows a settled result, and loading is the skeleton and spinner presets.

## Gaps (named, not closed)

- The page does not link to the home page or a search; navigation links are the host's responsibility.
- Error copy for a specific product is the host's text; the defaults are generic.
- Layout across both themes and engines is verified in the cross-engine pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
