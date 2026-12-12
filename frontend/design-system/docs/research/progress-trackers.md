# Research: progress trackers (ordered stages, current stage marked, done states not by color alone, accessible name)

Bead: scaffold-rx1.4.7.19 (catalog component Progress Trackers). Retrieved 2026-12-12: one full page read (MDN ARIA
progressbar role), within the K3 budget.

## Sources and quotes

MDN ARIA progressbar role (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role):

- "It is recommended to use a native `<progress>` or `<input type="range">` elements rather than the progressbar role."
- "Defines the string value or identifies the element (or elements) that label the progressbar element providing an
  accessible name. An accessible name is required."
- "The read-only aria-valuenow should be provided and updated unless the value is indeterminate, in which case don't
  include the attribute."
- "browsers automatically apply role presentation to all descendant elements of any progressbar element."
- "If the progress bar is describing the loading progress of a particular region of a page, include the aria-describedby
  attribute ... and set the aria-busy attribute to true on the region until it is finished loading."

## Findings and decision

1. A progress tracker is a list of stages, not a progressbar: the progressbar role is for a single measured value (MDN
   recommends native progress elements).
2. The list has an accessible name (MDN: an accessible name is required).
3. The current stage is marked with `aria-current="step"`; earlier and later stages are distinguished by a text or shape
   cue, not color alone (WCAG 1.4.1 via the catalog rule).
4. Stage state is readable as text (done, current, to do), not only in styling.

## Conflict and choice

- A single progressbar for the whole order (MDN native progress) versus an ordered list of stages: the stages are the
  content, so an ordered list is the choice; a native progress element is used only for a single measured value (see
  progress-bars.md).

## Comparable systems surveyed

- MDN progressbar role (read in full); no other source searched for this child.

## Gaps (named, not closed)

- The `aria-current="step"` pattern is not quoted from a fetched source here; the value is the catalog choice and needs
  a source before it is claimed.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
