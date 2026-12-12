# Research: snackbars (timed status message, timer-based removal and its alternative, pause, status role)

Bead: scaffold-rx1.4.8.2 (catalog component Snackbars). Retrieved 2026-12-12: one full page read (W3C WCAG 2.1
Understanding 2.2.1 Timing Adjustable). Within the K3 budget.

## Sources and quotes

W3C Understanding 2.2.1 Timing Adjustable (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG21/Understanding/timing-adjustable.html):

- "Content that operates on a timer does not need to be time adjustable if there is an alternative that does not rely on
  a timer. For example, ... a temporary message (such as a 'toast' message) ... the message disappears after 5 seconds.
  Users are able to identify the arrival of email through other means."
- "If the user has no other means of discovering the same information (or performing the same function), then each
  message would need to meet this success criterion in order to provide users with sufficient time to access the
  information."
- The criterion is met if the user can turn the limit off, adjust it over a range "at least ten times the length of the
  default setting", or is warned with "at least 20 seconds" to extend it.
- "Any process that happens without user initiation after a set time or on a periodic basis is a time limit."

## Findings and decision

1. A snackbar that auto-removes is a timed message; it is acceptable only if the information is also available another
   way (W3C 2.2.1).
2. When the snackbar is the only route to the information, it must allow pausing, extension, or switching off the timer
   (W3C 2.2.1).
3. A snackbar that carries an action (for example Undo) keeps the action available beyond the timer, or does not
   auto-remove (accessibility.build guidance recorded in toast-notifications.md).
4. The message is a status message (role status), announced politely without taking focus.

## Conflict and choice

- A fixed 4000 ms default (the preset) versus a longer default: the criterion gives no fixed number; the preset's
  default is a catalog choice. Choice: keep the timer for fire-and-forget confirmations only, and record the pause
  requirement as open.

## Comparable systems surveyed

- W3C Understanding 2.2.1 (read in full); other snackbar guidance was not fetched for this child.

## Gaps (named, not closed)

- The preset has no pause or extend control; the criterion requires one when the snackbar is the only route to the
  information.
- The default duration (4000 ms) is not sourced from a fetched page; the value stays a catalog choice until a source is
  quoted.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
