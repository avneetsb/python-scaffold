# Research: split buttons (default action, menu half, discoverability, keyboard)

Bead: scaffold-rx1.4.1.5 (catalog component Split Buttons). Retrieved 2026-12-12 with web_search. Calls for this record:
one (three queries), within the K3 budget of 8.

## Sources and quotes

Parts and use (this pass; learned, not used):

- Atlassian split button, https://atlassian.design/components/button/split-button/usage: "Split buttons have one clear
  default action alongside a group of similar actions." The dropdown menu icon button "requires an accessible name for
  assistive technologies."
- Material Design 3 split buttons, https://m3.material.io/components/split-button/guidelines: "Split buttons open a menu
  to give people more options related to an action" and "Split buttons are made of a common button and a menu icon
  button."
- Maersk split button, https://designsystem.maersk.com/components/split-button/: "Ensure the main action is the most
  commonly used action." and "Limit the number of menu items - ideally no more than 4-5."

Discoverability (this pass; learned, not used):

- Nielsen Norman Group, https://www.nngroup.com/articles/split-buttons/: "While a split button may seem like an obvious
  design pattern, options within the menu can have low discoverability." Users may not notice the menu half, so the
  options inside stay hidden.

Keyboard and names (this pass; learned, not used):

- W3C APG menu button, https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/: a menu button "opens a menu" and is styled
  with a downward arrow.
- Auric Artisan split button, https://auricartisan.com/accessibility-patterns/split-button/: "Each half is its own tab
  stop with its own name, so nobody has to guess which half they are on."

## Findings and decision

1. Structure (split-buttons refine bead): two controls that look like one, a main action and a menu half. Each half is
   its own button with its own name (Atlassian, M3, Auric).
2. Default (split-buttons refine bead): the main action is the most common action; the menu holds related, secondary
   actions (Maersk, Atlassian).
3. Menu size (split-buttons refine bead): no more than five menu items; more than that moves to another component
   (Maersk).
4. Discoverability (split-buttons refine bead): because the menu half is easy to miss, the menu half states its purpose
   in its accessible name, and the split is used only where the default and its variants are clear (NN/G).
5. Keyboard (split-buttons refine bead): Tab moves between the two halves; Enter and Space activate the focused half;
   the menu half opens the menu with aria-expanded and aria-haspopup (APG menu button).

## Comparable systems surveyed (learned, not used)

- Atlassian Design System, Material Design 3, Maersk Design System (design systems); Nielsen Norman Group (usability
  reference); W3C APG and Auric Artisan (accessibility patterns). Three of the five are design systems.

## Gaps (named, not closed)

- The menu item limit of five is one vendor's guidance; the preset keeps it as a documented default, not a rule of WCAG.
- The menu surface itself is a popover; placement follows placement.tsx.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
