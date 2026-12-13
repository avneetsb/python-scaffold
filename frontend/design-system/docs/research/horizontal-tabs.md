# Research: horizontal tabs (one panel at a time, selected from a row of tabs)

Bead: scaffold-rx1.4.7.11 (catalog component Horizontal tabs). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG tabs pattern (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

- "Tabs With Automatic Activation : A tabs widget where tabs are automatically activated and their panel is displayed when they receive focus."
- "Left Arrow : moves focus to the previous tab."
- "Right Arrow : Moves focus to the next tab."
- "Home (Optional): Moves focus to the first tab."
- "End (Optional): Moves focus to the last tab."
- "If the tab list is horizontal, it does not listen for Down Arrow or Up Arrow so those keys can provide their normal browser scrolling functions"
- "It is recommended that tabs activate automatically when they receive focus"

NN/g tabs used right (https://www.nngroup.com/articles/tabs-used-right/):

- "Tabs are a fundamental and frequently used control in interface design."

GOV.UK Design System tabs (https://design-system.service.gov.uk/components/tabs/):

- "use a table of contents to let users navigate quickly to specific sections of content"

## Findings and decision

1. The component is the APG tabs pattern with automatic activation: moving the selection with the arrow keys shows the
   panel at once, as the APG recommendation asks when panels show without noticeable latency. Panels here are local, so
   the recommendation holds.
2. Left and Right move one tab and wrap at both ends. Home and End go to the first and last tab. Only the selected tab
   is in the tab order (roving tabindex, the roving kernel). Up and Down are not captured, so the page keeps its scroll.
3. Each tab controls the one panel (`aria-controls`), and the panel is labelled by the selected tab (`aria-labelledby`).
4. Each tab is a button of at least 44 by 44 CSS pixels.
5. Empty tabs say "No sections."; loading and error are announced with `role="status"` and `role="alert"`.
6. The GOV.UK guidance is that tabs suit a set of sections a reader moves between; the same content needs a table of
   contents when JavaScript is off. This component renders one panel at a time, so a caller that needs the no-JavaScript
   case should use the table of contents component instead.

## Keyboard contract (APG tabs, automatic activation)

- Tab moves focus into the tab list on the selected tab and out of it to the panel.
- Right and Left arrows move to the next or previous tab, select it and move focus to it. Both wrap.
- Home and End select the first and last tab.
- Enter and Space on a focused tab select it (native button behaviour).

## Responsive behaviour

Root is an inline-size container named `htabs`. Below md the tab row keeps its gap; from md the tab padding grows and the
panel gets more block padding. The tab row does not scroll here; `scrollable-tabs` is the variant for many tabs.

## Dark-theme token mapping

The selected tab uses `--ds-text` with a 2px brand-600 underline; unselected tabs use `--ds-text-muted`. The panel uses
`--ds-surface`. Brand and semantic hues stay constant across themes. Contrast per token pair in dark theme is not measured
here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the base padding
applies. `aria-controls` and `aria-labelledby` are standard in all three engines. Chrome, Safari and Firefox were not run in
a browser in this session.

## Comparable systems surveyed

- Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/): learned, not used.
- Radix Primitives tabs (https://www.radix-ui.com/primitives/docs/components/tabs): learned, not used.
- GOV.UK Design System tabs (https://design-system.service.gov.uk/components/tabs/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Automatic activation rather than manual. Panels render locally with no latency, so the APG recommendation applies and the
reader sees the content on the arrow key without a second key press. The existing tests depend on this.

## Gaps (named, not closed)

- Manual activation (focus, then Enter to show a panel) is not offered; a caller that loads panels slowly needs it, and it
  is a separate decision.
- Tabs that are disabled individually are not supported; `disabled` applies to the whole set.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
