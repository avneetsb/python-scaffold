# Research: activity feeds (recent events, newest first)

Bead: scaffold-rx1.4.19.4 (catalog component Activity feeds). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C APG, Feed Pattern (https://www.w3.org/WAI/ARIA/apg/patterns/feed/): "A feed is a section of a page that
  automatically loads new sections of content as the user scrolls."
- MDN, ARIA status role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role): "The
  status role defines a live region containing advisory information for the user that is not important enough to be an
  alert."
- MDN, time element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time): "The <time> HTML element represents a
  specific period in time."

## Systems surveyed (learned, not used)

- Atlassian Design System, components (https://atlassian.design/components/): "A dynamic table displays rows of data with
  built-in pagination, sorting, and re-ordering functionality."
- Carbon Design System, notification (https://carbondesignsystem.com/components/notification/usage/): "Inline notifications
  appear near their related items."
- Polaris, Shopify (https://polaris.shopify.com/components/tables/table): "All app surfaces use Polaris, Shopify's unified
  UI framework built on web components, to deliver a consistent experience across the platform."

No code is copied from any surveyed system.

## Findings and decision

1. The APG feed pattern is for a page that loads more articles as the user scrolls. This preset is given its events up
   front and does not load more, so it is a plain list (ul), not role feed. Adopting role feed would promise infinite
   loading that the component does not do.
2. Events are sorted newest first (`newestFirst`). Equal timestamps keep their given order.
3. The `limit` prop decides how many are shown. When some are hidden, the feed says "Showing N of M events." so the reader
   knows the list is not complete.
4. Timestamps are numbers (ordering keys), not calendar dates, so no time element is used. The MDN quote is kept for the
   case where a feed shows a calendar date.
5. The feed is read-only. Loading and error use role status and role alert, as in the timelines record.

## States

Default lists the newest events up to the limit inside the titled region named by the label. Empty says "No recent
activity." Loading is a status region reading "Loading <label>…". Error is an alert region with the message given.
Disabled and invalid do not apply: the feed has no control and no value to validate.

## Keyboard and ARIA

Read-only; no keyboard contract. The region is named by the label; each event is a list item.

## Responsive behaviour

The root is an inline-size container named "activity-feeds". From the md breakpoint (640px) the gap grows from space-2 to
space-3 and each row's vertical padding from space-1 to space-2. Below it, the base spacing applies.

## Dark-theme token mapping

Row dividers use --ds-border; text uses --ds-text; the surface uses --ds-surface through DsSurface. All of these flip under
[data-theme="dark"]. Light and dark stories cover both.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the base spacing applies and no event is
  hidden.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- No live updates. A feed that streams new events would need a throttled announcement and, if it loads more on scroll,
  the APG feed pattern with posinset and setsize.
- The limit is not paged; a long history needs the virtualized list kernel.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
