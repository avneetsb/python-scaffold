# Research: avatars (a person's picture or initials, alternative text, fallback when the picture fails, blank name)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.7 (catalog component Avatars).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML.

## Sources and quotes

Atlassian avatar usage (read in full, 2026-12-12, https://atlassian.design/components/avatar/usage/):

- "Use circle avatars to represent a person."
- "Use the name prop to include alternative text for screen readers."
- "For decorative images, remove the name prop or leave it empty so it will be ignored by assistive technologies."
- "Don't use a tooltip with an avatar when it's non-interactive or disabled. The tooltip won't work for keyboard users and
  screen readers."

Radix Primitives Avatar (read in full, 2026-12-12, https://www.radix-ui.com/primitives/docs/components/avatar):

- "An image element with a fallback for representing the user."
- The example pairs `Avatar.Image` with `alt` and an `Avatar.Fallback` that shows initials ("PD") when no image is given.

Primer AvatarStack (read in full, 2026-12-12, https://primer.style/product/components/avatar-stack/):

- "Use AvatarStack when space is limited"
- Each `Avatar` in the example carries an `alt` text ("Primer logo", "GitHub logo").

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Use information in addition to color, such as shape or
text, to convey meaning."

WCAG 2.2 Understanding 1.4.11 Non-text Contrast (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html): "The visual presentation of the following have a
contrast ratio of at least 3:1 against adjacent color(s):"

## Findings and decision

1. An avatar represents a person, so it is a circle (Atlassian: circle for a person). Shape is the only visual change in
   this component; the fallback is text, not colour.
2. A picture carries its name as alternative text (Atlassian `name` prop; Primer `alt`). The component uses the person's
   name as `alt`, so the picture is announced by name.
3. Initials are the fallback when there is no picture (Radix `Avatar.Fallback`). The initials are an image role named
   with the full name, so the name is announced even when the letters are read as "GH".
4. Error state: when the picture fails to load, the component falls back to initials (Radix fallback). This is the
   applicable error state. The `onError` handler records the failed source, so the same source is not retried.
5. Blank name: the visible text is "?" and the name is "Unknown person". An avatar with no name is not decorative here,
   because it represents a person; a silent empty image would hide that.
6. The visible name is shown beside the avatar at `md` and above and hidden from assistive technology (`aria-hidden`), so
   the name is announced once, by the image role.
7. Tooltips are not used (Atlassian: a tooltip does not work for keyboard users or screen readers). The name is the
   accessible name instead.

## Conflict and choice

- Decorative versus named: Atlassian allows removing the name for decorative avatars. This component always represents a
  person, so the name is kept. Choice: always named.
- Loading state: Radix shows the fallback until the image loads (`delayMs`). This component relies on the browser's own
  image loading and does not add a skeleton, so loading is not a state here (named gap).

## Comparable systems surveyed (learned, not used)

- Atlassian avatar (read in full), Radix Avatar (read in full), Primer AvatarStack (read in full), WCAG 1.4.1 and
  1.4.11 (read in full).

## Responsive behaviour

- The root is an inline-size container named `avatars`. Below `md` (640px) the avatar is 2rem with initials only. At `md`
  and above it is 2.5rem and sits in a row with the visible name. The rule is built with `containerRule("avatars", "md", ...)`.

## Dark-theme token mapping

- Initials fill: `--ds-color-brand-100`; initials text: `--ds-color-brand-800` (8.1:1 on the fill). Brand hues are
  constant across themes (D4), so the avatar keeps its colour in dark theme.
- Visible name: `--ds-text`, which flips with `[data-theme="dark"]`.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  2rem layout applies, with initials only.
- The `onError` handler on `img` is supported in all three engines.

## States

- Default (initials), picture (src given and loaded), error (picture failed: initials), blank name ("?" and "Unknown
  person").
- Disabled, invalid do not apply: an avatar is not a control. Loading does not apply (named gap, point under Conflict).

## Gaps (named, not closed)

- The loading skeleton is not built (see Conflict).
- Cross-engine image error behaviour is verified in the cross-engine pass (P5), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
