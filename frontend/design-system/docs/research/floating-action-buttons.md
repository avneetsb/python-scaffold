# Research: floating action buttons (placement, size, accessible name, unavailable state, speed-dial menu)

Bead: scaffold-rx1.4.1.2 (catalog component Floating Action Buttons). Retrieved 2026-12-12 with web_search. Calls for
this record: one (three queries), within the K3 budget of 8.

## Sources and quotes

Usage and size (this pass; learned, not used):

- Material Design 3 FAB guidelines, https://m3.material.io/components/floating-action-button/guidelines: "Use a FAB for
  the most important action on a screen; it appears in front of all other content." Three sizes exist; the medium FAB is
  the most recommended and the small FAB is no longer recommended (paraphrase).

Accessibility (this pass; learned, not used):

- Material Design 3 FAB accessibility, https://m3.material.io/components/floating-action-button/accessibility: "Don't
  disable the FAB. If the action represented in the FAB is unavailable, the FAB shouldn't appear." and "Ensure the icon
  has a minimum 3:1 contrast ratio with the container."
- Material Web FAB, https://material-web.dev/components/fab/: "Icon-only FABs must include an aria-label that describes
  its action. Otherwise ... the FAB will default to announcing its visible contents."
- W3C APG accessible names, https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/: "Prefer Visible Text ...
  using the visible text for the accessible name simplifies maintenance."

Speed dial (this pass; learned, not used):

- Material Design 3 FAB menu, https://m3.material.io/components/fab-menu/guidelines: a FAB menu "should always appear in
  the same place as the FAB that opened it" and should always open from a FAB (paraphrase).
- Material UI speed dial, https://mui.com/material-ui/react-speed-dial/: a speed dial presents related actions with
  tooltips that can show persistently for touch users.
- vocab.design speed dial, https://vocab.design/speed-dial: a speed dial "fans out into three to six smaller related
  actions"; past six, another component should present the actions.

## Findings and decision

1. Use (FAB refine bead): one FAB per screen for the single most important action (M3). The medium size is the default;
   the small size is not used (M3).
2. Name (FAB refine bead): an icon-only FAB requires an accessible name that describes its action (Material Web, APG).
   The visible label, when present, is the name (APG).
3. Unavailable (FAB refine bead): a FAB is not disabled. When its action is unavailable the FAB is not rendered (M3).
4. Contrast (FAB refine bead): the icon meets 3:1 against the FAB container (M3, WCAG 1.4.11).
5. Speed dial (FAB refine bead): a speed dial holds three to six actions, opens from the FAB in the FAB's place, and
   shows action tooltips on focus and for touch users (M3 FAB menu, MUI, vocab.design).

## Comparable systems surveyed (learned, not used)

- Material Design 3 (guidelines, accessibility, FAB menu), Material Web (component), Material UI (speed dial),
  vocab.design (speed dial), W3C APG (names). Material Design 3 is a design system; the others are component libraries
  and references.

## Gaps (named, not closed)

- The FAB's position on small screens and against the navigation bar is not checked here; placement follows the
  container-query rules of responsive.md.
- Motion for the speed dial opening is not sourced; reduced motion follows streaming.md.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
