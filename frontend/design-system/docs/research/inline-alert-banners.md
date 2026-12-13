# Research: inline alert banners (severity role, visible severity word, dismiss control, container query)

Bead: scaffold-rx1.4.8.3 (catalog component Inline alert banners). Retrieved 2026-12-13: three pages fetched; each quoted
line was checked against the fetched text (W3C ARIA 1.2, W3C APG alert pattern, GOV.UK notification banner).

## Sources and quotes

W3C ARIA 1.2, live region roles (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines
checked):

- `alert`: "A type of live region with important, and usually time-sensitive, information."
- `status`: a live region "whose content is advisory information for the user but is not important enough to justify an
  alert".

W3C APG alert pattern (https://www.w3.org/WAI/ARIA/apg/patterns/alert/; fetched 2026-12-13, quoted lines checked):

- "Because alerts are intended to provide important and potentially time-sensitive information without interfering with
  the user's ability to continue working, it is crucial they do not affect keyboard focus."

GOV.UK notification banner (https://design-system.service.gov.uk/components/notification-banner/; fetched 2026-12-13,
quoted lines checked):

- Success banners use a text heading: "use headings like 'Success' - so that you're not relying on colour alone to convey
  meaning".
- The banner cites "meet WCAG 2.2 success criterion 1.4.1 Use of colour" for that heading rule.

## Findings and decision

1. A warning or error is assertive: it uses the `alert` role, which the ARIA 1.2 definition reserves for important,
   time-sensitive information. Information and success use the polite `status` role (ARIA 1.2).
2. Focus is not moved to a banner (APG alert pattern): an inline banner sits in the flow of the page and does not take
   the user's keyboard focus.
3. The severity is also stated in words ("Error:", "Warning:", "Success:", "Information:"), so the kind of message is
   not conveyed by the left border colour alone (GOV.UK; WCAG 1.4.1 as cited there).
4. The dismiss control is named "Dismiss message" and is at least 44 by 44 px. Dismissal hides the banner and reports
   it to the host.
5. A blank message renders nothing, so no empty alert is announced.
6. The md container breakpoint (640 px) adds padding; the border colour uses the semantic tokens for each severity.

## Conflict and choice

- `alert` for every severity versus only for danger and warning: choice is the existing `severityRole` mapping, which
  the ARIA definition supports; information is not urgent.
- A severity word versus colour only: choice is both, the word is visible text.

## Comparable systems surveyed

- W3C ARIA 1.2, W3C APG alert pattern, GOV.UK notification banner (all fetched).

## Applicable states

- Default: an information banner in context.
- Severity variants: warning and danger are assertive; success and information are polite.
- Dismissed: the banner is hidden and the dismissal is reported.
- Empty: a blank message renders nothing.
- Disabled and invalid: not applicable, because a banner has no input.

## Gaps (named, not closed)

- The banner does not show an action link; a banner with a call to action is not part of this preset.
- Severity colour contrast and the border width are verified in the cross-engine and contrast pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
