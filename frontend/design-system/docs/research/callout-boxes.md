# Research: callout boxes (aside semantics, tone labeled in text, landmark use sparingly, color not the only cue)

Bead: scaffold-rx1.4.8.5 (catalog component Callout Boxes). Retrieved 2026-12-12: one full page read (MDN ARIA
complementary role) and one browser search (four results, snippets only), within the K3 budget.

## Sources and quotes

MDN ARIA complementary role (read in full, 2026-12-12,
https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/complementary_role):

- "The complementary landmark role is used to designate a supporting section that relates to the main content, yet can
  stand alone when separated. These sections are frequently presented as sidebars or call-out boxes. If possible, use
  the HTML `<aside>` element instead."
- "The `<aside>` element has an implicit role of complementary, unless it has no accessible name and is nested in
  sectioning content."
- "If there is more than one complementary landmark role or `<aside>` element in a document, provide a label for each
  landmark using the aria-label attribute."
- "Landmark roles are intended to be used sparingly, to identify larger overall sections of the document. Using too many
  landmark roles can create 'noise' in screen readers."

Search snippets (2026-12-12, not read in full):

- EqualWeb callout, https://www.equalweb.com/academy/components/callout.html: "Pair the color with an icon and a word
  such as 'Warning', so meaning never rests on color alone (1.4.1)."
- Quarto callouts, https://quarto.org/docs/authoring/callouts.html: five callout types (note, warning, important, tip,
  caution); "The color and icon will be different" (the visual cue is color and icon).
- Posit callouts, https://opensource.posit.co/blog/2022-02-13_feature-callouts/: the same five types, with color and
  icon per type.

## Findings and decision

1. A callout is an `aside` (complementary) when it stands alone; it is labeled when more than one exists (MDN).
2. The tone is named in text ("Note", "Tip", "Warning") so meaning does not rest on color (EqualWeb, MDN 1.4.1 rule
   recorded in initial research).
3. Many labeled callouts on one page create landmark noise; a callout should be a landmark only where it stands alone
   (MDN).

## Conflict and choice

- An `aside` for every callout (preset) versus a plain group for in-text notes: MDN says landmarks are for larger
  sections and warns about noise. Choice: keep the `aside` where the callout stands alone; the in-text note form is
  recorded as an open variant.

## Comparable systems surveyed

- MDN complementary role (read in full), EqualWeb, Quarto, Posit (snippets).

## Gaps (named, not closed)

- The current preset labels every callout as its own landmark; the noise concern is open.
- Quarto and Posit are design-tool documentation; they are used only for the five-type list.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
