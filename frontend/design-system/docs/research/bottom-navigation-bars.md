# Research: bottom navigation bars (three to five destinations, icon plus label, navigation not actions, preserved state)

Bead: scaffold-rx1.4.7.9 (catalog component Bottom Navigation Bars). Retrieved 2026-12-12: one full page read (ExodeUI
bottom-navigation and tab-bar guide, which quotes Material 3 and Apple HIG), one browser search (five results), and the
Material 2 page (navigation text only, no guidance). Within the K3 budget.

## Sources and quotes

ExodeUI bottom navigation and tab bar guidelines (read in full, 2026-12-12,
https://www.exodeui.com/learn/bottom-navigation-tab-bars):

- Material Design 3: "navigation bars provide access to three to five destinations, each with an icon and label, and one
  destination is always active."
- Apple HIG (as quoted): "use a tab bar for navigation, not to provide actions, to keep it visible as people move
  between sections ... and to avoid overflow tabs."
- "Icon-only tabs save space but force people to guess. Labels make navigation clearer."
- "Apple notes that tab bars let people switch sections while preserving the current navigation state within each
  section."
- "Keep it fast, under about 250 milliseconds ... and simplify it when reduced motion is on."
- "If you need more than five, reconsider your structure before adding a 'More' tab."

Search snippets (2026-12-12, not read in full):

- Material Design 2 bottom navigation, https://m2.material.io/components/bottom-navigation: "display three to five
  destinations at the bottom of a screen. Each destination is represented by an icon and an optional text label."
- Material Design 3 navigation bar guidelines, https://m3.material.io/components/navigation-bar/guidelines: "Navigation
  bars provide access to three to five destinations."
- shadcn bottom navigation, https://www.shadcn.io/ui/bottom-navigation: "keeps three to five sections at the bottom of
  the screen, with badges and room for the home indicator."
- Chrome site navigation, https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/navbar: "links stay
  in the Tab order, with no focusgroup, role="menubar" ... or arrow-key handling" (site navigation is not an application
  menu).

## Findings and decision

1. Three to five top-level destinations; more than five is restructured, not a "More" tab (ExodeUI, M2, M3).
2. Every destination has an icon and a text label (ExodeUI).
3. The current destination is always active (M3). In catalog terms: `aria-current="page"` on the active destination,
   with a visible non-color cue (Chrome site navigation, consistent with top-navigation-bars.md).
4. Navigation only, not actions (ExodeUI, Apple HIG as quoted).
5. Each tab keeps its state when revisited (ExodeUI, Apple HIG as quoted).
6. Motion on the active indicator is short and disabled under reduced motion (ExodeUI).

## Conflict and choice

- `aria-pressed` toggle-style tabs versus `aria-current` link-style destinations: the research favors `aria-current`
  for navigation (Chrome). Choice: `aria-current` on the active destination. The preset's existing `aria-pressed` is
  recorded as a gap, not changed here.

## Comparable systems surveyed

- ExodeUI (read in full, quoting M3 and Apple HIG), Material Design 2 (snippet), Material Design 3 (snippet), shadcn
  (snippet), Chrome site navigation (snippet).

## Gaps (named, not closed)

- The Apple HIG page itself was not fetched; its rules are used only as quoted by ExodeUI.
- The Material 2 page gave no usable guidance text.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
