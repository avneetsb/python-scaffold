# Research: toast notifications (polite region, no focus, no auto-dismiss when actionable, named dismiss)

Bead: scaffold-rx1.4.8.1 (catalog component Toast Notifications). Retrieved 2026-12-12: one browser search (five
results) and one page read (accessibility.build Accessible Notifications and Toasts). The page read was truncated ("87
lines omitted" in the tool output), so only the quoted passages below were read; the rest is recorded as a gap. Within
the K3 budget.

## Sources and quotes

accessibility.build, Accessible Notifications and Toasts (read in part, 2026-12-12,
https://accessibility.build/guides/accessible-notifications):

- "If it can wait and needs no action, it is a toast: a polite live region that announces without taking focus and may
  auto-dismiss."
- "If the user has to act on it, it does not belong on a timer: keep it in a persistent alert banner, or ... an alert
  dialog."
- "A notification that carries an action or essential information must not auto-dismiss. An Undo button, an error the
  user has to fix, a warning they need to respond to: none of these should sit on a timer."
- "Default to role="status", and promote a message to role="alert" only when it genuinely cannot wait."
- "Do not create a separate assertive region for each message ... Keep one polite region as the announcement layer and
  append each new toast into it."
- "Cap how many toasts are on screen at once."
- "Notification ... Meaning is never color alone ... Lead the message with a word like Success or Error."
- "a timer that pauses on mouseenter and focusin."

Search snippets (2026-12-12, not read in full):

- W3C Understanding 2.2.1 Timing Adjustable, https://www.w3.org/WAI/WCAG21/Understanding/timing-adjustable.html: a toast
  that disappears after 5 seconds is an example of a timed message.
- ariaprobe toast guide, https://ariaprobe.com/en/guides/accessible-toast: "Do NOT auto-dismiss ... pause auto-dismiss
  while the user is hovering or ..."
- Chrome persistent toast notifications,
  https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/persistent-toast-notifications: "If the
  user is focused on a control inside the toast, pause dismissal until focus has left."

## Findings and decision

1. A toast is a polite status region; it never takes focus (accessibility.build).
2. A toast with an action or essential information is not auto-dismissed; a timed toast pauses on hover and focus
   (accessibility.build, ariaprobe, Chrome).
3. One polite region holds the queue; the visible count is capped (accessibility.build).
4. Meaning is in the text, not color alone (accessibility.build).
5. The dismiss control is a real named button (accessibility.build).

## Conflict and choice

- Auto-dismiss by default (common) versus no timer for actionable messages (accessibility.build, Chrome): the preset
  keeps its timer for fire-and-forget messages only; actionable messages are not auto-dismissed. Choice recorded; the
  timer behavior belongs to the snackbars record (see snackbars.md).

## Comparable systems surveyed

- accessibility.build (read in part), W3C Understanding 2.2.1, ariaprobe, Chrome persistent toast (snippets).

## Gaps (named, not closed)

- The page read was truncated; the stacking and React provider sections were read only in the visible portion. Those
  rules are cited from the visible text only.
- Pause-on-hover and focus behavior is not implemented in the preset.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
