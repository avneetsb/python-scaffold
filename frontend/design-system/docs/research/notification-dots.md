# Research: notification dots (an unread count on a dot, capped at 99+, hidden at zero, named for assistive technology)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.2 (catalog component Notification dots).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML.

## Sources and quotes

Atlassian badge usage (read in full, 2026-12-12, https://atlassian.design/components/badge/usage/):

- "Use badges to represent numerical data such as counts and metrics."
- "Use bold semantic appearances for badges that need higher visual prominence."
- "Number values are grouped and separated differently across countries and regions. Use your app's internationalization
  library or the browser's internationalization features."

Carbon Design System notification (read in full, 2026-12-12, https://carbondesignsystem.com/components/notification/usage/):
"Notifications are messages that communicate information to the user." (contrast: a notification is a message with
text; a dot is a count and carries no message).

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Use information in addition to color, such as shape or
text, to convey meaning."

WCAG 2.2 Understanding 1.4.11 Non-text Contrast (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html): "The visual presentation of the following have a
contrast ratio of at least 3:1 against adjacent color(s):"

## Findings and decision

1. A notification dot shows a count of unread items (Atlassian: counts and metrics). It is not interactive: the count is
   read where it is shown, and the control it belongs to is the thing the user activates.
2. The count is exact up to 99 and shows "99+" above that, so a large number cannot break the layout. The existing
   `dotLabel` rule is kept.
3. Zero or less draws nothing: no dot, no image role.
4. The count carries its meaning in text, so the dot is not colour alone (WCAG 1.4.1). The accessible name states the
   label and count, for example "Inbox: 2".
5. The dot is an image role with that name, not a live region. Decision reason: an unread count changing many times a
   minute would be announced repeatedly if it were live.
6. The fill is the danger hue, so the dot is distinct from the brand-filled badge (badges.md). Atlassian's bold
   appearance is for higher prominence; this dot is always prominent, so no bold variant is offered.

## Conflict and choice

- Dot versus numeric badge: both show counts. Choice: a notification dot uses the danger hue and a badge uses the brand
  hue, so the two are not confused on the same page.
- Bold appearance (Atlassian `dangerBold`) versus one danger fill. Choice: one fill, as in the existing component.

## Comparable systems surveyed (learned, not used)

- Atlassian badge (read in full), Carbon notification (read in full, for the difference between a message and a count),
  WCAG 1.4.1 and 1.4.11 (read in full).

## Responsive behaviour

- The root is an inline-size container named `notification-dots`. Below `md` (640px) the dot is 1rem high with
  `--ds-text-xs`. At `md` and above it is 1.25rem with `--ds-text-sm`. The rule is built with
  `containerRule("notification-dots", "md", ...)`.

## Dark-theme token mapping

- Fill: `--ds-color-danger-600`; text: `--ds-color-neutral-0` (4.8:1 between them). Both are constant across themes (D4).
  The fill is 3.7:1 against the dark surface `--ds-color-neutral-900`, above the 3:1 of WCAG 1.4.11, so no dark override
  is needed.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  1rem dot applies.
- `role="img"` with `aria-label` is supported in all three engines.

## States

- Default (count 1 to 99), capped (above 99 shows "99+"), empty (zero or less: nothing drawn).
- Loading, error, disabled and invalid do not apply: the dot displays a count it is given and has no control.

## Gaps (named, not closed)

- Locale-aware number grouping is not implemented: the cap is "99+" for every locale (Atlassian note).
- Cross-engine rendering of the dot size is verified in the cross-engine pass (P5), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
