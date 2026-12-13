# Research: inline text links (a link inside a sentence, with external links marked as opening in a new tab)

Bead: scaffold-rx1.4.7.22 (catalog component Inline text links). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

MDN a element (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a):

- "The <a> HTML element (or anchor element), with its href attribute , creates a hyperlink to web pages, files, email addresses"

Carbon Design System link (https://carbondesignsystem.com/components/link/usage/):

- "Links are used as navigational elements and can be used on their own or inline with text."

GOV.UK Design System links (https://design-system.service.gov.uk/styles/links/):

- "Links are blue and underlined by default."

WCAG 2.2 Link Purpose (In Context) (https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html):

- "The purpose of each link can be determined from the link text alone or from the link text together with its"

WCAG 2.2 Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):

- "Inline: The success criterion does not apply to inline targets in sentences or blocks of text."

## Findings and decision

1. The link is a native `a` element with its `href`, so it is a link to the browser and to assistive technology.
2. The link text must say where the link goes, so the component takes the text as children and does not add text of its own
   except the external note below.
3. An external link opens in a new tab with `rel="noopener noreferrer"`, so the new page cannot reach back to this one.
4. The external note "(opens in a new tab)" is a visually hidden suffix, so screen-reader users hear the change of context
   that a sighted reader sees.
5. Links are blue and underlined by default (GOV.UK). The underline is kept, so the link is not identified by colour alone.
6. Inline links are in running text. WCAG's enhanced target size does not apply to inline targets in sentences, so the
   link keeps its line box and is not padded to 44 by 44 pixels. This is a stated exception, not an omission.

## Keyboard contract

Tab reaches the link in document order. Enter follows it (native link behaviour). No other keys are captured.

## Responsive behaviour

Root is an inline-block container named `inlinelink`. A `div` would break the sentence, and container queries do not apply
to a bare inline element, so the root is the smallest box that can be a container. From md the underline offset and
thickness grow, so the underline is not crowded by descenders at larger sizes.

## Dark-theme token mapping

The link uses `--ds-color-info-600`, a semantic hue that stays constant across themes, with a 2px underline in the same
hue. Visited and hover states use the info ramp. The surrounding text uses `--ds-text`. Contrast per token pair in dark
theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the link keeps its
base underline offset. `rel="noopener noreferrer"` and `target="_blank"` are standard in all three engines. Chrome, Safari
and Firefox were not run in a browser in this session.

## Comparable systems surveyed

- Carbon Design System link (https://carbondesignsystem.com/components/link/usage/): learned, not used.
- GOV.UK Design System links (https://design-system.service.gov.uk/styles/links/): learned, not used.
- GOV.UK Design System components index (https://design-system.service.gov.uk/components/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

A hidden "(opens in a new tab)" note over a visible icon, because an icon alone is not announced and the GOV.UK guidance
keeps the link text plain. The note is text, so it is available in every engine.

## Gaps (named, not closed)

- The external note is fixed English text; localisation is a caller concern.
- Link purpose is judged by the caller's text; the component does not check it.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
