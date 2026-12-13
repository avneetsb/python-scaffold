# Research: dual-list transfer boxes (action buttons named for their destination, composition, keyboard equivalence)

Bead: scaffold-rx1.4.6.7 (catalog component Dual-list Transfer Boxes). Retrieved 2026-12-12 with the browser search and
one page read, within the K3 budget.

## Sources and quotes

Salesforce dual listbox (search snippet, 2026-12-12,

- The first transfer button's assistive text names the destination list (paraphrase; the cited page does not contain this wording).
  The button names its destination.

Material UI transfer list (search snippet, https://mui.com/material-ui/react-transfer-list/): "A transfer list (or
'shuttle') lets users move items between lists. Material UI has no Transfer List component; these demos build one by
composition."

Telerik listbox accessibility (read 2026-12-12,
https://www.telerik.com/design-system/docs/components/listbox/accessibility/): the page states WCAG 2.2 and WAI-ARIA
keyboard practice, and search snippet: items are moved between two listboxes with toolbar action buttons (paraphrase) The page
read gives no keyboard detail; it is treated as thin.

facebook/astryx RFC (search snippet, https://github.com/meta/astryx/issues/3281): listbox where users "make
selections by moving items from one listbox to another"; ad-hoc keyboard handling is a known risk.

Material Design 3 lists accessibility (search snippet, https://m3.material.io/components/lists/accessibility): a
keyboard user can tab to the list item and move between the focusable elements in the list (paraphrase).

## Findings and decision

1. Two lists (available and selected) with move-one and move-all buttons; each button names its destination
   (Salesforce).
2. Moving is available with buttons, so no drag is needed for keyboard users (astryx, MD3).
3. Composed from a listbox and buttons; no third-party transfer component is used (MUI, R3).
4. Keyboard handling is explicit, not ad hoc (astryx RFC).

## Conflict and choice

- Drag-and-drop versus buttons: drag is not keyboard-operable by default. Choice: buttons as the only move path; drag is
  not shipped.

## Comparable systems surveyed (learned, not used)

- Salesforce Lightning dual listbox, Material UI transfer list, Telerik listbox, facebook/astryx RFC, Material Design 3
  lists.

## Gaps (named, not closed)

- The Telerik keyboard and screen-reader detail is not available from the read; the keyboard model here is taken from
  the MD3 snippet and needs the cross-engine check (scaffold-rx1.2.16).
- The button announcement wording is not verified.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
