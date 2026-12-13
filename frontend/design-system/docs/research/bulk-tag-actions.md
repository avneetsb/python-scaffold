# Research: bulk tag actions (add or remove one tag on the selected trades; counted result)

Bead: scaffold-rx1.5.4.4 (catalog component Bulk tag actions). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text (whitespace normalized).
Tradebook-domain quotes are carried from docs/research/finance/fin-tradebook.md.

## Sources and quotes

- Carbon Design System, data table usage (https://carbondesignsystem.com/components/data-table/usage/): "Users can perform a
  single action or batch actions against selected items." and "Actions applied to the chosen selected items are found in the
  default table toolbar or batch action mode."
- Carbon Design System, data table usage: "To exit the batch action mode, the user can select the cancel button on the far
  right of the bar or deselect all items."
- Carried from fin-tradebook.md, Tradervue bulk edit (learned, not used): "Use the checkboxes to select the trades you want
  to edit."
- Carried from fin-tradebook.md, TraderSync (learned, not used): "the toolbar that appears above the list".
- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "In content
  implemented using markup languages, status messages can be programmatically determined through role or properties such
  that they can be presented to the user by assistive technologies without receiving focus."
- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html): "Labels or
  instructions are provided when content requires user input."

## Systems surveyed (learned, not used)

- Carbon (IBM): batch actions apply to the chosen selected items, from the toolbar that appears with the selection.
- TraderSync and Tradervue (carried from fin-tradebook.md): selection by checkbox, and the actions above the list.
- W3C WCAG status-message guidance: the result of a bulk action is announced without moving focus.

## Findings and decision

1. Selection is the blotter's. The component receives the selected ids and applies the tag to those trades only (Carbon:
   the actions apply to the chosen selected items). Ids that are not in the trade list are ignored.
2. The tag is normalized before it is applied: trimmed, lowercase, single spaces (finance/tradebook normalizeTag). "Gap "
   and "gap" are the same tag, so the same trade cannot hold it twice.
3. The status reports the count: "Added "gap" to 2 of 2 selected trades." A tag every selected trade already has changes
   nothing and says "No selected trade changed." A count is more useful than a repeated success message, and it is
   announced in a status region.
4. With no selection, or with an empty tag, both actions are disabled and the state says why ("No trades selected.").
   Enter in the tag field submits Add; a disabled submit is not triggered by Enter.
5. The selected trades are listed with their current tags, so the reader sees the change in place.

## States

Default selects two sample trades (T-1001 and T-1002). No selection says "No trades selected." and disables both actions.
An empty tag disables both actions. A bulk change that changes nothing reports that.

## Keyboard and ARIA

The tag field is a labeled input with a description ("Applied to every selected trade."). The two actions sit in a group
named "Tag actions": Add tag is the form's submit button, Remove tag is a second button. The result is in a status region,
so it is announced without moving focus.

## Responsive behavior

The root is an inline-size container named "bulk-tag-actions". Below 640 px the field and the buttons stack. From 640 px
the field and the group sit side by side, aligned to the end.

## Dark-theme token mapping

Input border and surface use --ds-border-strong and --ds-surface; the buttons use --ds-color-brand-600 with
--ds-color-neutral-0 text. Both themes use the same tokens; light and dark stories cover both.

## Browser notes

- Container queries: the md layout relies on them. Below the supported versions the controls stack.
- Status regions are announced by the supported assistive technologies in all three engines; the cross-engine check is in
  the browser matrix pass (plan D6).
- Chrome, Safari and Firefox were not run in a browser in this session.

## Gaps (named, not closed)

- Remove on trades that hold no tag reports "No selected trade changed." The remove action does not offer a choice of
  tags to remove; one tag is typed each time.
- Bulk actions beyond tags (status, delete) are not part of this component.
- The selection is supplied by the parent; the component does not select rows.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 3 of 3 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 2 (plan/evidence-2026-12-13-h3-batch2*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
