# Research: badges (numeric count on a control, capped at 99+, hidden at zero, labelled for assistive technology)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.1 (catalog component Badges).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML. Material 3 pages were fetched but
render their content with JavaScript, so they are not cited.

## Sources and quotes

Atlassian badge usage (read in full, 2026-12-12, https://atlassian.design/components/badge/usage/):

- "Badge is used to display numeric status data."
- "Use badges to represent numerical data such as counts and metrics."
- "Number values are grouped and separated differently across countries and regions. Use your app's internationalization
  library or the browser's internationalization features."

Atlassian tag usage (read in full, 2026-12-12, https://atlassian.design/components/tag/usage/): "Don't use tags for
people." (contrast: a badge is for counts, a tag for categories).

GOV.UK Design System tag (read in full, 2026-12-12, https://design-system.service.gov.uk/components/tag/):

- "Do not use colour alone to convey information, because it’s not accessible."

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html):

- "Use information in addition to color, such as shape or text, to convey meaning."

WCAG 2.2 Understanding 1.4.11 Non-text Contrast (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html):

- "The visual presentation of the following have a contrast ratio of at least 3:1 against adjacent color(s):"

## Findings and decision

1. A badge is a count (numeric status data), not a category; it is not interactive (Atlassian badge usage).
2. The count is exact up to 99 and shown as "99+" above that, so one large number cannot break the layout. This is the
   existing `badgeText` rule and is kept.
3. A zero count draws nothing. An empty badge is never shown, so no image role or label is exposed for zero.
4. The count carries its meaning in text, so colour is not the only signal (WCAG 1.4.1). The accessible name states the
   label and the capped count, for example "Messages: 99+".
5. The count is exposed as an image role with that name, not as a live region. A live region would announce every
   change of an unread count, which is noisy. Decision reason: the count is read when the user reaches the control.

## Conflict and choice

- Bold, high-prominence badges (Atlassian `dangerBold`) versus a single neutral style. Choice: one brand-filled pill
  (`--ds-color-brand-600` with `--ds-color-neutral-0` text, about 6.3:1). Prominence is a per-use choice that this
  component does not yet expose.
- Live announcement of changes versus a static name. Choice: static name (point 5).

## Comparable systems surveyed (learned, not used)

- Atlassian badge (read in full), GOV.UK tag (read in full, for the colour rule), Atlassian tag (read in full, for the
  category versus count split), WCAG 1.4.1 and 1.4.11 (read in full).
- Material 3 badge and Shopify Polaris badge were fetched; neither page rendered its content, so they are not cited.

## Responsive behaviour

- The root is an inline-size container named `badges`. At the `md` breakpoint (640px container width) the count grows
  from 1.25rem to 1.5rem with a larger font. The rule is built with `containerRule("badges", "md", ...)`.
- Below `md` the badge uses the base size; no viewport media query is used.

## Dark-theme token mapping

- Light: fill `--ds-color-brand-600` with text `--ds-color-neutral-0` (6.3:1 between them). The fill against the light
  surface is also 6.3:1.
- Dark (`[data-theme="dark"]`): fill `--ds-color-brand-400` with text `--ds-color-neutral-900`. The brand-600 fill would
  be 2.8:1 against the dark surface `--ds-color-neutral-900`, below the 3:1 of WCAG 1.4.11; brand-400 is 6.0:1 against
  that surface and the text on it is 6.0:1.

## Browser notes

- Container queries (size) are used through the `@container` rule. caniuse (https://caniuse.com/css-container-queries,
  read 2026-12-12): Chrome "106 - 158 : Supported" with "105 : Partial support"; Safari "16.0 - 27.1 : Supported";
  Firefox "110 - 161 : Supported".
- Below Chrome 106, Safari 16 or Firefox 110 the `@container` rule is ignored and the base size applies. The component
  stays legible, so no fallback rule is needed.

## States

- Default (count 1 to 99), capped (above 99), empty (zero or less, not finite: nothing drawn).
- Loading, error, disabled and invalid do not apply: the badge displays a count it is given and has no control.

## Gaps (named, not closed)

- Cross-engine rendering of the container rule is verified in the cross-engine pass (scaffold-rx1.2.16), not here.
- Locale-aware number grouping (Atlassian note) is not implemented: the cap is "99+" for every locale.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
