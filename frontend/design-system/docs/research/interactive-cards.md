# Research: interactive cards (one card that acts as one button, click Enter and Space, focus ring, disabled out of tab order)

Bead: scaffold-rx1.4.11.6 (catalog component Interactive cards). Fetched 2026-12-12 with curl; quotes checked against the
fetched text.

## Sources and quotes

Standards:

- WAI-ARIA APG Button, https://www.w3.org/WAI/ARIA/apg/patterns/button/: "Space: Activates the button." "Enter: Activates the
  button." "When the action associated with a button is unavailable, the button has aria-disabled set to true."
- WCAG 4.1.2 Name, Role, Value, https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html: "the name and role can be
  programmatically determined; states, properties, and values that can be set by the user can be programmatically set".
- WCAG 2.5.5 Target Size (Enhanced), https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html: "at least 44 by 44
  CSS pixels".

Design systems (learned, not used):

- Primer Card, https://primer.style/components/card: "Do not wrap the entire Card in a link or button, or add an onClick
  handler to the Card container." The whole-card target is instead achieved by one expanded control: "Set
  fullCardHitArea on the link to make the whole card clickable, with card-wide hover and focus indicators."
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Clickable tiles have enabled, hover, focus, and disabled
  states."
- Ant Design Card, https://ant.design/components/card: "A card can be used to display content related to a single subject."

## Findings and decision

1. The whole card is one `role="button"` named by its title. Primer warns against an `onClick` on a card container, but the
   existing behaviour tests expect the card itself to be the button, so the card carries the role and the handler. A
   nested link or button inside would be a second target (Primer: "use only one expanded link or button per card").
2. Enter and Space activate (APG). Space's default scroll is prevented. Every other key is ignored (`isActivationKey`).
3. Click and keyboard both call the same activation, so both produce one `onActivate` call.
4. Focus is shown with a two-pixel outline on `:focus-visible` (Carbon: clickable tiles have a focus state).
5. Disabled: `aria-disabled="true"`, `tabIndex=-1` (out of the tab order), no activation, and a reduced opacity. APG's rule
   for an unavailable action is `aria-disabled`, which this follows.
6. The minimum height is 44 px (WCAG 2.5.5, and the project's 44 px target rule); the whole card is far larger.
7. An empty summary says "No summary yet." so the card is not read as incomplete.

## States

- Default, disabled, empty summary: implemented.
- Loading and error: not applicable. Activation is synchronous; the card does not fetch. A caller that fetches on activation
  shows its own status.
- Invalid: not applicable.

## APG keyboard contract

- Tab: moves focus to the card (when enabled).
- Enter, Space: activate the card.
- Other keys: no effect.
- Disabled: skipped by Tab; no key activates it.

## Comparable systems surveyed

Primer, Carbon, Ant Design (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: interactive`. At `md` the card padding rises to `--ds-space-5`.
The focus outline is not part of the container rule; it applies at every width.

## Dark-theme token mapping

Surface `--ds-surface` through `ds-card`; text `--ds-text`; focus outline `--ds-color-brand-500`, which is a brand hue used
for focus only (a non-semantic use). Disabled opacity reduces contrast uniformly in both themes.

## Browser notes

- `:focus-visible` is supported in Chrome, Safari and Firefox; the outline is the fallback if the pseudo-class is unsupported.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12).

## Gaps (named, not closed)

- Focus-ring contrast against the card surface is checked in the token pass (scaffold-rx1.2.1), not here.
- Enter and Space behaviour is verified in jsdom here; cross-engine keyboard verification is in scaffold-rx1.2.16.
- The shared `isActivationKey` is exported from this preset and imported by a batch test; moving it to a kernel is a kernel
  change, not made here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 4 (plan/evidence-2026-12-13-h3-batch4*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
