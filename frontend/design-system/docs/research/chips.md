# Research: chips (removable filter chips, named remove controls, Enter and Space, reported removal, 44px targets)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.5 (catalog component Chips).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML.

## Sources and quotes

Carbon Design System tag accessibility (read in full, 2026-12-12,
https://carbondesignsystem.com/components/tag/accessibility/):

- "Dismissible tags are in the tab order and receive focus around the close icon. Pressing Enter or Space will dismiss
  the tag."
- "Do not add an onClick functionality to the dismissible tag, and only reserve interactions for the close icon in the
  tag."
- "Do not nest buttons within the operational tag."

GOV.UK Design System tag (read in full, 2026-12-12, https://design-system.service.gov.uk/components/tag/):

- "Tags are only used to indicate a status. Do not make a tag interactive by making it into a link or button."

W3C APG Button Pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/button/):

- "Space : Activates the button."
- "A button is a widget that enables users to trigger an action or event, such as submitting a form, opening a dialog,
  canceling an action, or performing a delete operation."

WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "Make custom targets at least 44 by 44 pixels."

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Use information in addition to color, such as shape or
text, to convey meaning."

## Findings and decision

1. A chip that can be removed has one interactive control: its remove button, named for the chip it removes
   ("Remove filter Open"). The chip text itself is not a control (Carbon: only the close icon is interactive).
2. Enter and Space both activate a native button (APG button pattern). The component uses native `<button>` elements,
   so this is provided by the browser and needs no key handler.
3. The chip list is a labelled list ("Active filters") so assistive technology announces how many filters there are.
4. Removal reports the removed item and the remaining items (`onRemove(item, remaining)`), so the caller can update its
   query. This is the existing contract and is kept.
5. The remove target is at least 44 by 44 CSS pixels (WCAG 2.5.5, the project rule in the brief), so the visible "×" is
   padded to that size.
6. Interactivity is not signalled by colour alone: the remove "×" is a visible control with a name (WCAG 1.4.1).
7. A chip that is only a label (no remove) is not a button (GOV.UK). This component always offers removal, so it is
   interactive and stays a button.

## Conflict and choice

- Tab order: Carbon keeps one Tab stop per dismissible tag. The tag-inputs record (scaffold-rx1.4.6.6) uses arrow keys
  with a single stop. Choice: native buttons in the native Tab order, because a filter set is short. Roving focus across
  chips (arrow keys) is a named gap, not built here.
- Empty state: the list is replaced by "No filters applied." so an empty filter set is said in words.

## Comparable systems surveyed (learned, not used)

- Carbon tag (read in full), GOV.UK tag (read in full), W3C APG button (read in full), WCAG 2.5.5 and 1.4.1 (read in full).
- Atlassian tag (read in full) was used for the rule that tags are for categorisation, not for people; not repeated here.

## APG keyboard contract

- Tab: moves to the next remove button (one stop per chip).
- Enter or Space: removes the focused chip (native button activation, APG button pattern).
- Focus after removal is not moved by this component; focus returns to the document when the focused button disappears.
  This is a named gap (see below).

## Responsive behaviour

- The root is an inline-size container named `chips`. Below `md` (640px) the chips stack in a column. At `md` and above
  they flow in a wrapped row. The rule is built with `containerRule("chips", "md", ...)`.

## Dark-theme token mapping

- Chip surface: `--ds-surface-muted`; border: `--ds-border`; text: `--ds-text`; remove control: `--ds-text-muted`.
- Disabled remove control: `--ds-text-subtle`. Focus ring: `--ds-color-brand-500`. All flip with `[data-theme="dark"]`.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  column layout applies.
- Native buttons behave the same in Chrome, Safari and Firefox for Enter and Space.

## States

- Default, empty (no filters: "No filters applied."), disabled (every remove button disabled; removal is not reported).
- Loading and error do not apply: the chips are a filter set the caller supplies. Invalid does not apply: any string is a
  valid filter label.

## Gaps (named, not closed)

- Focus management after removal (move focus to the next chip or the empty message) is not implemented.
- Arrow-key roving focus across chips is not implemented (native Tab order is used).
- The 44px target is verified by a CSS rule, not measured in a browser; the cross-engine pass measures it.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
