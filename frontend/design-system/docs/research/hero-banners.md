# Research: hero-banners (prominent page message with one main action)

Bead: scaffold-rx1.4.18.1 (catalog component Hero banners). Retrieved 2026-12-13: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- GOV.UK Design System, Notification banner (https://design-system.service.gov.uk/components/notification-banner/):
  "Use a notification banner to tell the user about something they need to know about"
- Atlassian Design, Section message (https://atlassian.design/components/section-message/usage): "A section message is
  used to alert users to a particular section of the screen."
- W3C WAI-ARIA 1.2, glossary (https://www.w3.org/TR/wai-aria-1.2/): "A type of live region with important, and usually
  time-sensitive, information."
- MDN, button element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button): "This Boolean
  attribute prevents the user from interacting with the button: it cannot be pressed or focused."
- W3C APG, Button pattern (https://www.w3.org/WAI/ARIA/apg/patterns/button/): "Space : Activates the button."
- W3C WCAG 2.2, Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): "at least
  44 by 44 CSS pixels"

## Systems surveyed (learned, not used)

- GOV.UK Design System, notification banner: a message placed where the user needs it, with one clear purpose.
- Atlassian Design, section message: an alert scoped to one section of the screen, not the whole page.
- Bootstrap 5.3, breakpoints (https://getbootstrap.com/docs/5.3/layout/breakpoints/): "Breakpoints are customizable widths
  that determine how your responsive layout behaves across device or viewport sizes in Bootstrap." Learned as the
  viewport model this component does not use.

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. A hero is one prominent headline with one action. The headline is an h1 inside a section, and the section is a
   region named by that headline (aria-labelledby), so a screen reader reaches the banner by its message.
2. The action is a native button. The APG Button pattern gives its keyboard contract: Space and Enter both activate it.
   The component adds no key handling; activation is the browser's.
3. Disabled uses the native attribute. The MDN text states it "cannot be pressed or focused", so a disabled action leaves
   the tab order. The surrounding copy must say why, because the control itself cannot explain.
4. A blank headline is an explicit empty state with no action. Loading is a status region and an error is an alert: the
   ARIA glossary defines the alert role as a live region for important, time-sensitive information.
5. The call-to-action target is at least 44 by 44 CSS pixels (WCAG 2.2 enhanced; the design-system rule in the brief).

## States

Default shows the headline and the action. Empty (blank headline) shows "No banner message to show." and no action.
Loading is a status region reading "Loading banner…". Error is an alert region with the message given. Disabled is the
native disabled attribute on the action; the headline is unchanged. Invalid is not applicable: the banner takes no input.

## Keyboard contract (APG Button pattern)

When the action has focus, Space and Enter activate it (APG Button pattern, quoted above). Focus shows a two-pixel
outline in the brand token. Disabled removes the action from focus order. The jsdom test asserts the click and the
disabled behaviour; key activation is the browser's own and is not reproduced in jsdom.

## Responsive behaviour

The root is an inline-size container named hero-banners. Container queries are an alternative to media queries
(MDN, quoted above), so the md breakpoint (640px) applies to the container, not the viewport. From md the section padding
and the headline size increase. The rule is built by containerRule from kernels/responsive.ts.

## Dark-theme token mapping

The section background is --ds-surface-muted and its text is --ds-text; both flip under [data-theme="dark"]. The
headline takes --ds-text. The action keeps the brand token --ds-color-brand-600 with --ds-color-neutral-0 text, because
brand hues stay constant across themes (COLOR_GUIDELINES, plan D4). Contrast of that pair in dark theme is not measured here.

## Browser notes

- Container size queries (caniuse, https://caniuse.com/css-container-queries): Chrome 106 and later (105 partial),
  Firefox 110 and later, Safari 16.0 and later. Below those versions the md padding is not applied and the base padding
  is shown; the layout still works.
- The section, h1 and native button are supported in every engine.
- Chrome, Safari and Firefox were not run in this session; the jsdom tests are the only evidence.

## Decision

Use a labelled region with a native button, an explicit empty state, and a container-query md rule. The reason is that
the banner must be found by its message and the action must be the browser's own button, so keyboard and disabled
behaviour need no custom code.

## Gaps (named, not closed)

- No cross-engine test (Chrome, Safari, Firefox); the container query fallback is described, not exercised.
- No contrast measurement for the action in dark theme.
- The disabled action gives no visible reason; that copy belongs to the consumer.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 2 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
