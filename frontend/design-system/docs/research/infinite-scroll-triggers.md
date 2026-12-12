# Research: infinite scroll triggers (announced loading and loaded states, reachable footer, explicit alternative, no side effects in render)

Bead: scaffold-rx1.4.7.17 (catalog component Infinite Scroll Triggers). Retrieved 2026-12-12: the accessibility.build
pagination guide (section on infinite scroll and Load More), read in full earlier this session (2026-12-12,
https://accessibility.build/guides/accessible-pagination). No new fetch was needed.

## Sources and quotes

accessibility.build, Accessible Pagination (read in full, 2026-12-12,
https://accessibility.build/guides/accessible-pagination):

- "Infinite scroll ... carries the most accessibility risk of the three patterns. A screen reader user is not told that
  new items appeared unless you announce it through a live region. A keyboard user can be unable to reach the footer at
  all."
- "If you adopt it anyway, announce the loading and loaded states politely, make sure a keyboard user can Tab past the
  feed to whatever follows it, and provide an explicit alternative, whether that is a Load More button, a 'view all'
  link, or classic pagination."
- "The pattern that appends articles as you scroll has its own ARIA support in role="feed", but for most lists a Load
  More button is simpler and kinder."
- Load More: "announce the result through a live region ... move focus to the first new item ... The first new item
  needs tabindex="-1" so it can receive programmatic focus."
- "While the fetch is in flight, disable the button and change its text to 'Loading…' so it cannot be pressed twice and
  so the state is announced."
- "A polite live region ... must be present before the update, not created at the moment of the change, or the first
  announcement is missed."

## Findings and decision

1. A live region (polite) announces loading and loaded states, present before any update (accessibility.build).
2. The footer and anything after the feed must stay reachable by keyboard (accessibility.build).
3. An explicit alternative (Load More, view all, or classic pagination) is provided with infinite scroll
   (accessibility.build).
4. Loading is announced and the trigger cannot be pressed twice; focus moves to the first new item when Load More is
   used (accessibility.build).
5. The trigger decides whether more content loads; it does not run side effects during render (catalog rule, consistent
   with the record above).

## Conflict and choice

- Automatic loading on scroll (infinite scroll) versus a user-initiated Load More: the guide prefers Load More for most
  lists. Choice: the trigger component stays a sentinel that reports when to load, and a Load More button is the
  recommended path in the catalog.

## Comparable systems surveyed

- accessibility.build (read in full); no other sources were searched for this child.

## Gaps (named, not closed)

- The `onLoad` call happens during render in the current preset; the fix (move the call into an effect or event) is a
  preset change, not made here.
- role="feed" is not used by the catalog; the guide notes it as an option only.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
