# Research: button groups (single and multi choice, single tab stop, arrow keys, group size)

Bead: scaffold-rx1.4.1.7 (catalog component Button Groups). Retrieved 2026-12-12 with web_search. Calls for this record:
one (three queries), within the K3 budget of 8.

## Sources and quotes

Pattern and tab stop (this pass; learned, not used):

- W3C APG toolbar pattern, https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/: "Grouping controls into toolbars can also
  be an effective way of reducing the number of tab stops in the keyboard interface."
- tempertemper, https://www.tempertemper.net/blog/how-button-groups-should-work-for-keyboard-users: "A single tab stop
  for keyboard users": once a keyboard user has tabbed onto the button group, "they would then move from button to
  button using the arrow keys, rather than further tab presses."
- Material Design 3 button group accessibility, https://md3.io/components/button-group/accessibility/: "Tab reaches
  every button." and the arrow keys "leave focus on the same button. The group adds no arrow-key navigation."

Choice (this pass; learned, not used):

- Utah Design System, https://designsystem.utah.gov/library/components/buttonsTags/segmentedButton: "A segmented button
  is a compact grouping of options that permits users to select only one option from the provided set."
- Michelin Design System, https://designsystem.michelin.com/components/segmented-buttons: segmented buttons "may replace
  two radio buttons or a single checkbox to allow users to choose between two opposing states."
- Android Developers segmented button, https://developer.android.com/develop/ui/compose/components/segmented-button: a
  multi-select row "lets users choose between two and five items. For more complex choices, or more than five items, use
  chips."

Radio semantics (this pass; learned, not used):

- W3C APG radio group pattern, https://www.w3.org/WAI/ARIA/apg/patterns/radio/: a radio group inside a toolbar uses
  arrow keys, and Tab moves focus in and out of the toolbar.

## Findings and decision

1. Tab stop (button-groups refine bead): one tab stop for the whole group, with arrow keys moving focus among its
   buttons, and Tab leaving the group (APG toolbar, tempertemper). Material Design 3 instead keeps arrows on the same
   button; this record follows APG because it reduces tab stops and keeps arrow movement, and the difference is named as
   a gap.
2. Single choice (button-groups refine bead): a single-choice group selects one button and clears the others, using
   aria-pressed or a radio group (Utah, APG radio). Enter and Space select (MD3).
3. Multi choice (button-groups refine bead): a multi-choice group holds two to five items; more than five moves to chips
   (Android).
4. Two states (button-groups refine bead): a two-option group replaces a pair of radios or a checkbox where the two
   states are opposing (Michelin).

## Comparable systems surveyed (learned, not used)

- W3C APG (accessibility pattern); tempertemper (accessibility write-up); Material Design 3 (design system); Utah Design
  System (design system); Michelin Design System (design system); Android Developers (component library). Three of the
  six are design systems.

## Gaps (named, not closed)

- The conflict between APG (arrow movement inside the group) and Material Design 3 (arrows stay on one button) is named
  here; the preset follows APG.
- The five-item limit is Android guidance, not an accessibility rule.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
