# Research: profile cards (who a person is, initials for a photo, role in words, mail link with a 44 px target)

Bead: scaffold-rx1.4.11.11 (catalog component Profile cards). Fetched 2026-12-12 with curl; quotes checked against the
fetched text.

## Sources and quotes

Design systems (learned, not used):

- Primer Avatar, https://primer.style/components/avatar: "Avatar is an image that represents a user or organization."
  Its examples pair the image with an `alt` text such as "Mona user avatar".
- Ant Design Avatar, https://ant.design/components/avatar: the `alt` prop: "This attribute defines the alternative text
  describing the image".
- Primer Card, https://primer.style/components/card: "Card is a styled container component that groups related content."
  Its rule for links: "Keep secondary controls outside the link."
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Tiles are simple and foundational. Cards can be very
  complex."

Standards:

- MDN `<article>`, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/article: a product card or independent item is a
  self-contained composition.
- WCAG 2.5.5 Target Size (Enhanced), https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html: "The size of the
  target for pointer inputs is at least 44 by 44 CSS pixels except when:"

## Findings and decision

1. The card is an `article` named by the person's name, with the name as its heading (MDN).
2. The initials are `aria-hidden` because the name is already read. Ant Design's avatar takes an icon or children as the
   fallback when an image fails to load ("You can set icon or children as the fallback for image load error"); this
   component has no photo, so the initials are the fallback.
3. The role is stated in words beneath the name.
4. The email is a `mailto:` link with `minHeight` and `minWidth` of 44 px (WCAG 2.5.5, and the project's 44 px target rule).
5. Without a name it says "No profile to show." rather than rendering an unnamed card.
6. Loading and error are announced and hide the profile.

## States

- Default, empty (no name), loading, error: implemented.
- Disabled: not applicable (the mail link is the only control and is always available when an email exists).
- Invalid: not applicable. The email is displayed as given; no format check is run here, so an invalid address produces an
  invalid link rather than an error message. This is a named gap.

## Comparable systems surveyed

Primer, Ant Design, Carbon (learned, not used).

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: profile`. Below 640 px the initials sit above the name. At the
`md` breakpoint the article becomes a row: initials on the left, name, role and email stacked on the right.

## Dark-theme token mapping

Initials: background `--ds-color-brand-100`, text `--ds-color-brand-800`. These are fixed brand hues and do not flip in dark
mode; the contrast of the initials on the dark surface is a named gap (see below). Name `--ds-text`; role
`--ds-text-muted`; card surface `--ds-surface`.

## Browser notes

- `article`, `h3`, `mailto:` links, flex layout: standard in all three engines.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12).

## Gaps (named, not closed)

- Email format is not validated; an invalid address is shown as given (invalid state not applicable as implemented).
- The initials use fixed brand hues. Their contrast on the dark surface is not measured here; it belongs to the token pass
  (scaffold-rx1.2.1).
- The shared `initialsOf` helper lives in `avatars.tsx`; the D2 kernel move is not made here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 2 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
