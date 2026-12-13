# Research: icon buttons (accessible name, tooltip, tap target, toolbar grouping)

Bead: scaffold-rx1.4.1.3 (catalog component Icon Buttons). Retrieved 2026-12-12 with web_search. Calls for this record:
one (three queries), within the K3 budget of 8.

## Sources and quotes

Accessible name (this pass; learned, not used):

- W3C WCAG 2.2 technique ARIA14, https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA14: aria-label provides "an
  accessible name where a visible label cannot be used".
- W3C Understanding 4.1.2, https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html: "the name and role can be
  programmatically determined".
- W3C APG names and descriptions, https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/: aria-label "enables
  authors to name an element with a string that is not visually rendered".

Use and size (this pass; learned, not used):

- Material Design 3 icon buttons, https://m3.material.io/components/icon-buttons/guidelines: "Use a filled, tonal, or
  outlined icon button when the button needs more visual separation from the background."
- DX Playbook icon button, https://dx-playbook.toyota-europe.com/cds/components/buttons/icon-button: "Use them sparingly
  where space is constrained and the icon is unambiguous." and avoid icon buttons "when a label is needed for clarity".
- eBay Playbook icon button, https://playbook.ebay.com/design-system/components/icon-button: "The recommended minimum
  accessibility tap target for buttons is 48x48." and a tooltip "displays on hover or long-press".

Toolbar grouping (this pass; learned, not used):

- W3C APG toolbar pattern, https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/: grouping controls in a toolbar "can also
  be an effective way of reducing the number of tab stops"; "When tabbing into the toolbar, focus returns to the control
  that last had focus."

## Findings and decision

1. Name (icon-buttons refine bead): every icon-only button carries an accessible name (aria-label) that states its
   action, because the icon has no visible label (WCAG 4.1.2, ARIA14, APG).
2. Use (icon-buttons refine bead): an icon button is used only where the icon is unambiguous and space is constrained; a
   label is used when clarity needs one (DX Playbook).
3. Target (icon-buttons refine bead): the tap target is at least 48 by 48 CSS pixels even for a small glyph (eBay; WCAG
   2.5.5 gives 44).
4. Tooltip (icon-buttons refine bead): a tooltip shows the name on hover, focus and long-press, so the meaning is
   visible to sighted users (eBay).
5. Group (icon-buttons refine bead): a row of icon buttons is a toolbar with one tab stop and arrow-key movement; focus
   returns to the last control (APG toolbar, roving tabindex in roving.tsx).

## Comparable systems surveyed (learned, not used)

- Material Design 3 (design system), DX Playbook (Toyota component system), eBay Playbook (design system), W3C APG and
  WCAG (accessibility references). Three of the four are design systems.

## Gaps (named, not closed)

- The tooltip delay and the long-press duration are not sourced; the preset takes them as parameters.
- The icon set is not chosen here; icons come from the catalog's icon source.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
