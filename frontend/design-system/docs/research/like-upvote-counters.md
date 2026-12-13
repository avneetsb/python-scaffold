# Research: like and upvote counters (toggle button, fixed label, compact count, polite announcement)

Bead: scaffold-rx1.4.5.8 (catalog component Like/Upvote Counters). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Toggle semantics (learned, not used):

- W3C APG button pattern, https://www.w3.org/WAI/ARIA/apg/patterns/button/: a toggle button uses `aria-pressed`; "it is
  critical the label on a toggle does not change when its state change[s]".
  uncontrolled, the viewer's own like is added or removed as the button toggles.
- Lampung like, https://lampung.kartadinata.app/docs/en/components/like: optimistic update: the count rolls up before
  the server answers; if the server refuses, the update rolls back and the reason is shown (paraphrase).

Count format (learned, not used):

- Stack Overflow vote, https://stackoverflow.design/system/components/vote: separate upvote and downvote counts and a
  total.
- Frontend System Design like button, https://completefrontend.com/system-design/problems/like-button: compact notation
  with `Intl.NumberFormat` `notation: "compact"`; "Round down with `roundingMode: "trunc"`", so 1,999 shows "1.9K"; "For
  a normal feed, the count does not tick up live".

Announcement and outcome (learned, not used):

- MDN ARIA live regions, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions: dynamic
  changes not obvious to assistive technology are exposed by live regions.
- UX Patterns like button, https://uxpatterns.dev/patterns/social/like-button: "Do not assume optimistic updates will
  always succeed"; verify the button is operable and its state is announced.

## Findings and decision

1. A `button` with `aria-pressed`; the label stays fixed, for example "Like", and the state is the pressed flag (APG).
2. The count is shown in compact form, rounded down, with the exact number below 1,000 (completefrontend, Sundae).
3. The viewer's own action updates the count at once; the total is the server count plus the viewer's own change
   (Dowel).
4. A failed optimistic update rolls back and says why, in a polite live region (Lampung, MDN).
5. The count does not tick live in a feed; it refreshes on fetch or visibility (completefrontend).

## Conflict and choice

- Live count versus static count: live updates cost subscriptions and distract; the research chooses a static count that
  refreshes on fetch, and a polite announcement for the viewer's own action only.

## Comparable systems surveyed (learned, not used)

- W3C APG, Dowel UI, Lampung Design System, Stack Overflow Design System, completefrontend, Sundae UI, MDN, UX Patterns
  for Developers.

## Gaps (named, not closed)

- Server rollback timing and retry are out of scope for the presentational counter.
- Screen-reader wording of the polite announcement is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
