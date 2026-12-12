# Research: empty states (system status, a learning cue, a direct next step, no silent blank)

Bead: scaffold-rx1.4.8.6 (catalog component Empty States). Retrieved 2026-12-12: one full page read (NN/g Designing
Empty States in Complex Applications) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

NN/g Designing Empty States in Complex Applications (read in full, 2026-12-12,
https://www.nngroup.com/articles/empty-state-interface-design/):

- "The default of an empty space is to simply remain empty ... it ultimately creates confusion and decreases user
  confidence."
- "Empty states that are intentionally designed ... can be used to: Communicate system status to the user; Help users
  discover unused features; Provide direct pathways for getting started with key tasks."
- "A brief system message within the content area at completion of the process ... would be a simple yet effective way
  to increase the visibility of system status."
- "Inaccurate system-status messages for empty states are particularly harmful."
- "Provide direct pathways (i.e., links) to getting started with key tasks related to populating the empty state."
- "If there is no relevant data to display after a process has completed, use the empty space to provide a system-status
  message in the empty space that briefly states that no content is available."

Search snippets (2026-12-12, not read in full):

- UX4G empty state, https://ux4g.gov.in/components/empty-state: "An Empty state screen is used to prompt the user to
  take action or provide input when there is no existing data or content to display."
- UX Planet empty state, https://uxplanet.org/empty-state-design-a-practical-guide-94ad0adbda45: empty states appear on
  first use, after clearing data, when no results are found, or when content is gated.
- ux.center empty state, https://ux.center/en/patterns/empty-state/: "A good empty state says why it is empty and what
  goes ..."

## Findings and decision

1. An empty state says why it is empty and gives a status message, not a silent blank (NN/g, ux.center).
2. A next step is offered as a direct control or link (NN/g, UX4G).
3. A status message is set only after the process completes, never a premature "no records" (NN/g).
4. The status is announced to assistive technology as a polite status region, or the empty section is named by its title
   (catalog rule).

## Conflict and choice

- Generic label ("Empty") versus a title that says what is empty (NN/g: explain why): the title is used as the section
  name. Choice: the section is named by its visible heading.

## Comparable systems surveyed

- NN/g (read in full), UX4G, UX Planet, ux.center (snippets).

## Gaps (named, not closed)

- The preset has no body text explaining why the list is empty; this is an open change.
- Only two systems plus NN/g are used; further design-system sources are not retrieved.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
