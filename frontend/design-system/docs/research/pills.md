# Research: pills (toggle buttons with aria-pressed, a labelled group, the full selected set reported, 44px targets)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.6 (catalog component Pills).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML.

## Sources and quotes

W3C APG Button Pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/button/):

- "Toggle button: A two-state button that can be either off (not pressed) or on (pressed)."
- "To tell assistive technologies that a button is a toggle button, specify a value for the attribute aria-pressed ."
- "Space : Activates the button."

Carbon Design System tag accessibility (read in full, 2026-12-12,
https://carbondesignsystem.com/components/tag/accessibility/):

- "Selectable tags are in the tab order and focus is shown around each tag. Pressing Enter or Space toggles the selection
  on and off."

Atlassian tag usage (read in full, 2026-12-12, https://atlassian.design/components/tag/usage/): "They can be rendered as
non-interactive, or as interactive elements to support linking and removal with a close button."

WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): "Make custom targets at least 44 by 44 pixels."

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Use information in addition to color, such as shape or
text, to convey meaning."

## Findings and decision

1. A pill is a two-state toggle: each one is a `<button>` with `aria-pressed` set to true or false (APG toggle button).
   The name is the pill's text, so the pressed state is announced with the name.
2. The selected state is not colour alone: a pressed pill also shows a check mark (`aria-hidden`, so it is not read
   twice), and `aria-pressed` carries the state to assistive technology (WCAG 1.4.1).
3. The group is a `role="group"` with the label prop as its accessible name ("Tags" by default), so the set is named.
4. Each toggle reports the full selected set after the change (`onChange(selected)`). This is the existing contract.
5. The target is at least 44 by 44 CSS pixels (WCAG 2.5.5, the project rule), so each pill has a minimum height and width
   of 44px.
6. Empty: with no items the group is not drawn; "No tags to choose from." is shown in its place, so no empty group is
   announced.

## Conflict and choice

- Carbon's selectable tag toggles with Enter or Space; the native button does both (APG). Choice: native buttons.
- Atlassian and GOV.UK say that interactive tags are a distinct case from status labels (GOV.UK: "Do not make a tag
  interactive by making it into a link or button" applies to status tags). A pill is a filter that the user toggles, so
  its interactivity is the purpose of the component. Choice: pills are buttons; status labels stay in status-indicators.

## Comparable systems surveyed (learned, not used)

- W3C APG button (read in full), Carbon tag (read in full), Atlassian tag (read in full), GOV.UK tag (read in full, for
  the status-versus-interactive split), WCAG 1.4.1 and 2.5.5 (read in full).

## APG keyboard contract

- Tab: moves between pills (each pill is a Tab stop, the native button order).
- Enter or Space: toggles the focused pill and updates `aria-pressed` (APG toggle button, native button activation).

## Responsive behaviour

- The root is an inline-size container named `pills`. Below `md` (640px) the pills stack in a column. At `md` and above
  they flow in a wrapped row. The rule is built with `containerRule("pills", "md", ...)`.

## Dark-theme token mapping

- Unselected pill: surface `--ds-surface`, border `--ds-border-strong`, text `--ds-text`.
- Selected pill: fill `--ds-color-brand-600`, text `--ds-color-neutral-0` (about 6.3:1 on the fill; brand hues are
  constant across themes, D4). Disabled: text `--ds-text-subtle`, border `--ds-border`. Focus ring `--ds-color-brand-500`.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  column layout applies.
- `aria-pressed` on native buttons is supported in all three engines.

## States

- Default (items, with defaultSelected pressed), empty (no items: "No tags to choose from."), disabled (every pill
  disabled; toggles are not reported).
- Loading and error do not apply: the items are supplied by the caller. Invalid does not apply: any label is a valid
  pill.

## Gaps (named, not closed)

- Arrow-key movement between pills is not implemented; native Tab order is used.
- The 44px target is verified by a CSS rule, not measured in a browser; the cross-engine pass measures it.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
