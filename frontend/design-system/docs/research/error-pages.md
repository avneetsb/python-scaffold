# Research: error pages (visible error message, plain explanation, recovery action, never color alone)

Bead: scaffold-rx1.4.8.7 (catalog component Error Pages). Retrieved 2026-12-12: one partial page read (NN/g
Error-Message Guidelines; its visibility section was read, and the tool output omitted 68 lines) and one browser search
(five results, snippets only). Within the K3 budget.

## Sources and quotes

NN/g Error-Message Guidelines (partial read, 2026-12-12, https://www.nngroup.com/articles/error-message-guidelines/):

- "Display the error message close to the error's source ... Proximity helps users associate the error message content
  with the interface elements needing attention."
- "Use noticeable, redundant, and accessible indicators."
- "never use exclusively color or animation to indicate errors."
- Heuristic 9: "Help Users Recognize, Diagnose, and Recover from Errors."

Search snippets (2026-12-12, not read in full):

- Aten Design Group accessible website design,
  https://atendesigngroup.com/articles/6-guidelines-accessible-website-design: general accessibility guidance (scope
  only).
- Medium error message design,
  https://medium.com/thinking-design/how-to-write-design-user-friendly-error-messages-87d0207bb902: "You need to
  describe what happened, why it happened, and what the user can do about it."
- W3Schools accessibility errors, https://www.w3schools.com/accessibility/accessibility_errors.php: "The error has the
  role alert ... It would make a screen reader read out the content."
- AAArdvark 4.1.3 Status Messages, https://aaardvarkaccessibility.com/wcag-plain-english/4-1-3-status-messages/:
  plain-language guide to status messages (scope only).

## Findings and decision

1. The message says what happened, why, and what the user can do (Medium, NN/g heuristic 9).
2. An error page or banner announces with role alert so a screen reader reads it (W3Schools).
3. Error text is not color alone (NN/g).
4. The retry action is a named button; the error code is shown for support (catalog rule).

## Conflict and choice

- Retry offered for every code (preset) versus retry only where a retry can help: a 404 cannot be fixed by retrying.
  Choice: keep the retry button optional (passed in by the caller) and record the code-specific rule as an open owner
  decision.

## Comparable systems surveyed

- NN/g (partial read), Medium, W3Schools, Aten, AAArdvark (snippets).

## Gaps (named, not closed)

- The NN/g read was partial (68 lines omitted); the rest of the guidance is not claimed.
- The GOV.UK error-page guidance was not retrieved.
- Retry-After handling for 429 and 503 is not implemented.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
