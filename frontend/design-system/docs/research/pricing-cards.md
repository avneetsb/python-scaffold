# Research: pricing cards (plan, discounted price in whole cents, one choose action, disabled and announced states)

Bead: scaffold-rx1.4.11.10 (catalog component Pricing cards). Fetched 2026-12-12 with curl; quotes checked against the
fetched text.

## Sources and quotes

Design systems (learned, not used):

- Primer Card, https://primer.style/components/card: "Use Card.Button inside Card.Heading for an action that does not
  navigate." It "supports native button attributes, including disabled, and defaults to type="button"."
- Primer Card, the single-action rule: "Use only one expanded link or button per card."
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Clickable tiles have enabled, hover, focus, and disabled
  states."
- Ant Design Card, https://ant.design/components/card: "A card can be used to display content related to a single subject."
  Its loading prop: "Shows a loading indicator while the contents of the card is being fetched."

Standards:

- WAI-ARIA APG Button, https://www.w3.org/WAI/ARIA/apg/patterns/button/: "Space: Activates the button." "Enter: Activates the
  button." "When the action associated with a button is unavailable, the button has aria-disabled set to true."
- MDN `<s>`, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/s: "Use the `<s>` element to represent things that are no
  longer relevant or no longer accurate."
- WCAG 2.5.5 Target Size (Enhanced), https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html: "at least 44 by 44
  CSS pixels".

## Findings and decision

1. One card per plan; the card is a region named by the plan (Ant: one card, one subject).
2. The choose action is a native `button` labelled "Choose <plan>" and it is the only action (Primer: one action per card).
3. The price is discounted in integer cents; the original price is struck through with `<s>` (MDN: no longer accurate),
   and the discounted price is shown in full.
4. Disabled uses the native `disabled` attribute, so the button cannot be activated and is skipped in the tab order. APG's own
   rule for an unavailable button is `aria-disabled="true"`; the native attribute is used here because the button is a
   plain `button` with no custom keyboard handling to keep.
5. Loading and error replace the price with `status` and `alert` regions. The button is hidden during loading so a stale
   price cannot be chosen.
6. No plan name says "No plan selected" rather than an unnamed card.

## States

- Default, empty (no plan), disabled, loading, error: implemented.
- Invalid: not applicable (the price is set by the caller, not typed by the user).

## Comparable systems surveyed

Primer, Carbon, Ant Design (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: pricing`. At the `md` breakpoint the section padding rises to
`--ds-space-5`. The button keeps a 44 by 44 px minimum target at all widths.

## Dark-theme token mapping

Surface `--ds-surface` through `ds-card`; text `--ds-text`. The struck-through price inherits the text colour. No brand hue
is used for the price, so the card flips with the theme.

## Browser notes

- Native `button` with `disabled`, `s` and `section` are standard in all three engines.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12).

## Gaps (named, not closed)

- The "/ month" period and the "$" symbol are fixed text. A currency-aware display needs the number-formatting kernel
  (scaffold-rx1.2.13) and is not used here; this is a named gap.
- Discounts with fractional percentages use float arithmetic inside `discountedCents`. D8 requires integer minor units; the
  current tests pin integer percentages only. Named, not changed.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
