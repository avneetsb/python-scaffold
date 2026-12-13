# Research: avatar groups (a row of people, overflow counted as +N, a named group, an empty message)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.8 (catalog component Avatar groups).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML.

## Sources and quotes

Atlassian avatar group usage (read in full, 2026-12-12, https://atlassian.design/components/avatar-group/usage/):

- "An avatar group displays a number of avatars grouped together in a stack or grid."
- "Truncated: For groups larger than six, five avatars are displayed. Additional avatars are represented as an avatar with
  the text +N (where N is the remaining number of avatars above five)."
- "Use the label prop to describe the list's entity type, for example: if the label is team members for a group of five
  avatars, the screen reader announcement would be "list team members"."
- "When there is more than one avatar group on the page, make sure to differentiate each group with a unique label."

Primer AvatarStack (read in full, 2026-12-12, https://primer.style/product/components/avatar-stack/):

- "AvatarStack displays two or more Avatars in an inline stack."
- "An AvatarStack displays a minimum of 2 Avatars and a maximum of 4 Avatars."
- "Don't use AvatarStack if there is adequate space to show 4 Avatars or less."

Atlassian avatar usage (read in full, 2026-12-12, https://atlassian.design/components/avatar/usage/): "Use the name prop
to include alternative text for screen readers."

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Use information in addition to color, such as shape or
text, to convey meaning."

## Findings and decision

1. A group is a collection: it has a label that names the entity type ("Members"), so the screen reader announces the list
   by its kind (Atlassian: the label prop). Each group on a page needs its own label (Atlassian).
2. Each visible person is an image role named with the person's name, so the group can be read name by name.
3. Overflow is counted, not dropped: the people beyond `max` become one "+N" item with the accessible name "N more"
   (Atlassian shows the remainder as +N, quoted above). The existing `visibleAvatars` rule is kept.
4. The overflow item is named with the count, so the hidden number is announced, not only shown.
5. Empty: with no people, no group is drawn; "No people in this group." is shown in its place, so an empty group is not
   announced as a group with nothing in it.
6. The default limit is 3, below both systems' maxima (Primer 4, Atlassian 5), because the component also has to fit a
   narrow container.

## Conflict and choice

- Atlassian shows a dropdown of the hidden names on hover; that is a hover-only list, which keyboard users cannot reach.
  Choice: a count only ("+N"), with no hover menu.
- Limit: Atlassian shows five in a stack, Primer a maximum of four. Choice: 3 by default, set by the caller through `max`.

## Comparable systems surveyed (learned, not used)

- Atlassian avatar group (read in full), Atlassian avatar (read in full), Primer AvatarStack (read in full), WCAG 1.4.1
  (read in full).

## Responsive behaviour

- The root is an inline-size container named `avatar-groups`. Below `md` (640px) avatars overlap by 0.5rem (a stack). At
  `md` and above they sit apart with a gap and a larger size (2.5rem). The rule is built with
  `containerRule("avatar-groups", "md", ...)`.

## Dark-theme token mapping

- Each avatar: fill `--ds-color-brand-100`, text `--ds-color-brand-800`, ring `--ds-surface` (so overlapping avatars stay
  separate in both themes). Empty message: `--ds-text-muted`.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  overlapping stack applies.
- Flex layout and `margin-inline-start` are supported in all three engines.

## States

- Default (people shown, overflow counted), empty (no names: "No people in this group."), overflow (names beyond `max`
  become "+N").
- Disabled, loading, error, invalid do not apply: the group displays names the caller supplies and has no control.

## Gaps (named, not closed)

- No hover or list menu for the overflow (see Conflict); a keyboard-reachable list of hidden names is not built.
- The grid layout Atlassian describes (three rows) is not built; only the stack is.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
