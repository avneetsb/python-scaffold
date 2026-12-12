# Research: load-more buttons (disabled while loading, announced result, focus to first new item, hidden when nothing remains)

Bead: scaffold-rx1.4.7.18 (catalog component Load-more Buttons). Retrieved 2026-12-12: the accessibility.build
pagination guide, Load More section, read in full earlier this session (2026-12-12,
https://accessibility.build/guides/accessible-pagination). No new fetch was needed.

## Sources and quotes

accessibility.build, Accessible Pagination (read in full, 2026-12-12,
https://accessibility.build/guides/accessible-pagination):

- "A Load More button is the friendliest of the three patterns, because the user chooses when to load, so the moment is
  predictable."
- "When the new items arrive, do two things: announce the result through a live region ('Loaded 10 more articles, 30 of
  200'), and move focus to the first new item so a keyboard or screen reader user lands on the new content rather than
  being left at the button."
- "The first new item needs tabindex="-1" so it can receive programmatic focus."
- "While the fetch is in flight, disable the button and change its text to 'Loading…' so it cannot be pressed twice and
  so the state is announced."
- "A polite live region ... must be present before the update, not created at the moment of the change, or the first
  announcement is missed."

## Findings and decision

1. Load More is user-initiated, so the moment of loading is predictable (accessibility.build).
2. Disable the button and show "Loading…" while the fetch runs (accessibility.build).
3. Announce the result through a polite live region present before the update (accessibility.build).
4. Move focus to the first new item (with tabindex -1) so the keyboard user lands on new content (accessibility.build).
5. Hide the button when no more content exists (catalog rule; the guide's end-of-list handling is not quoted here).

## Conflict and choice

- Focus left on the button (simple) versus focus moved to the first new item (guide): the guide's rule is adopted,
  because the keyboard user would otherwise be left behind the new content. The focus move requires the caller to supply
  the item reference; this is a gap for the preset.

## Comparable systems surveyed

- accessibility.build (read in full, Load More section); no other source searched for this child.

## Gaps (named, not closed)

- The preset does not move focus to the first new item and has no live-region result announcement; both are open.
- The end-of-list announcement is not quoted from a fetched source.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
