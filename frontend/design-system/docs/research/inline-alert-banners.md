# Research: inline alert banners (severity conveyed by text as well as color, alert for urgent messages, status otherwise)

Bead: scaffold-rx1.4.8.3 (catalog component Inline Alert Banners). Retrieved 2026-12-12: one full page read (W3C WCAG
2.1 Understanding 1.4.1 Use of Color) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

W3C Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html):

- "Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or
  distinguishing a visual element."
- "if content relies on the user's ability to accurately perceive or differentiate a particular color an additional
  visual indicator will be required regardless of the contrast ratio between those colors."
- "This criterion requires a visible alternative to color."
- "Examples of information conveyed by color differences: 'required fields are red', 'error is shown in red'."

Search snippets (2026-12-12, not read in full):

- UX4G system alert, https://ux4g.gov.in/components/system-alert: "Severity is conveyed by icon and text, never by
  color alone (WCAG 1.4.1)."
- accessibility.build notifications, https://accessibility.build/guides/accessible-notifications: "Whether a message is
  a success or an error is carried by text or a labeled icon, not by a green or red background alone."
- Perpendicular Angel alert banners, https://accessibility.perpendicularangel.com/tests-by-component/alert-banners/: the
  alert banner displays a message with strong visual emphasis.

## Findings and decision

1. Severity is shown as visible text or a labeled icon, not color alone (W3C 1.4.1, UX4G, accessibility.build).
2. Urgent messages (danger, warning) use role alert; others role status (accessibility.build guidance recorded in
   notifications records).
3. A dismiss control is a named button (catalog rule shared with toast-notifications.md).

## Conflict and choice

- Color-coded banner (common) versus text-labeled banner (W3C 1.4.1): the text label is required. Choice: a visible
  severity word (Info, Success, Warning, Error) in the banner, as the record for this component states; the preset
  currently sets data-severity only.

## Comparable systems surveyed

- W3C Understanding 1.4.1 (read in full), UX4G, accessibility.build, Perpendicular Angel (snippets).

## Gaps (named, not closed)

- The preset does not show a visible severity word; this is an open change.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
