# Research: back-to-top buttons (shown after scrolling, labeled, stationary, user-controlled scroll, one per page)

Bead: scaffold-rx1.4.7.25 (catalog component Back-to-top Buttons). Retrieved 2026-12-12: one full page read (NN/g
Back-to-Top Button Design Guidelines) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

NN/g Back-to-Top Button Design Guidelines (read in full, 2026-12-12, https://www.nngroup.com/articles/back-to-top/):

- "Use a Back to Top button for pages that are longer than 4 screens."
- "Label the button Back to Top. This phrase is most descriptive. An icon only (e.g., an arrow pointing up) can be
  ambiguous."
- "Have one sticky Back to Top link per page instead of including multiple links in every section of the page."
- "Keep the button small so it doesn't cover important page elements. But, if you are on a touch screen, make it big
  enough so people can tap it."
- "Consider delaying the appearance of a Back to Top option until after users scroll a few pages AND indicate that they
  want to scroll up."
- "Make the button stationary. Once it appears, don't allow it to move."
- "Let users control scrolling. Never allow the page to scroll automatically."

Search snippets (2026-12-12, not read in full):

- Utah Design System back to top, https://designsystem.utah.gov/library/components/navigationLinks/backToTop: "The
  button's focus state should be a 3:1 contrast ratio ... The button should display a visible focus state when users tab
  to them."
- DigitalA11Y scroll to top focus, https://www.digitala11y.com/scroll-to-top-where-should-the-focus-land/: after a
  scroll-to-top, the keyboard focus can stay on the button while the view moves (focus placement is a stated question).
- Deque ARIA buttons, https://www.deque.com/blog/accessible-aria-buttons/: "Buttons need a fully visible keyboard focus
  outline so users can see them when tabbing."

## Findings and decision

1. Show the button only after the reader has scrolled well past the first screens, and only when the page is long
   (NN/g).
2. The visible label is "Back to top"; an icon alone is ambiguous (NN/g); an accessible name is required either way.
3. One button per page; the button does not move once shown (NN/g).
4. The button is a real button with a visible focus outline and 3:1 focus contrast (Utah, Deque).
5. Activation must not move focus unexpectedly; where focus goes after the jump is an open question (DigitalA11Y).

## Conflict and choice

- Icon-only arrow (the preset's current "↑" glyph with aria-label) versus visible text "Back to top" (NN/g): NN/g
  prefers the words. Choice: keep the accessible name "Back to top" (aria-label) and show the words on the catalog
  button; the icon-only glyph is not the recommended form.

## Comparable systems surveyed

- NN/g (read in full), Utah Design System, DigitalA11Y, Deque (snippets).

## Gaps (named, not closed)

- The focus destination after the jump is not decided here (DigitalA11Y question).
- The appearance delay ("scroll a few pages and indicate you want to scroll up") is not implemented; the preset shows
  the button past a fixed threshold.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
