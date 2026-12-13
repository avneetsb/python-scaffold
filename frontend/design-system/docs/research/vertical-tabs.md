# Research: vertical tabs (a tab list stacked beside its panel, moved with the up and down arrows)

Bead: scaffold-rx1.4.7.12 (catalog component Vertical tabs). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG tabs pattern (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

- "If the tablist element is vertically oriented, it has the property aria-orientation set to vertical ."
- "Down Arrow performs as Right Arrow is described above."
- "Home (Optional): Moves focus to the first tab."
- "End (Optional): Moves focus to the last tab."

Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/):

- "A tablist with a vertical orientation to browse through content."

NN/g tabs used right (https://www.nngroup.com/articles/tabs-used-right/):

- "Tabs are a fundamental and frequently used control in interface design."

## Findings and decision

1. The tab list is a `tablist` with `aria-orientation="vertical"`, so assistive technology announces the orientation and the
   keys that move between tabs.
2. Up and Down move and select one tab, with wrap, as the APG pattern says for a vertically oriented list. Left and Right
   are not captured, so horizontal scrolling of the page keeps working.
3. Each tab controls the one panel, and the panel is labelled by the selected tab.
4. Only the selected tab is in the tab order (roving tabindex, the roving kernel). Home and End go to the ends.
5. Each tab is a button of at least 44 by 44 CSS pixels, so the stacked column stays usable by touch.
6. Empty tabs say "No sections."; loading and error are announced with `role="status"` and `role="alert"`.

## Keyboard contract (APG tabs, vertical orientation)

- Tab moves focus into the list on the selected tab and out of it to the panel.
- Down and Up arrows move to the next or previous tab, select it and move focus to it. Both wrap.
- Home and End select the first and last tab.

## Responsive behaviour

Root is an inline-size container named `vtabs`. Below md the list sits above its panel as a column. From md the list and
the panel sit side by side, the list at a fixed minimum width, so the same component reads as a sidebar in a wide container.

## Dark-theme token mapping

The selected tab uses `--ds-text` with a brand-600 edge; unselected tabs use `--ds-text-muted`. The panel uses `--ds-surface`
and the list edge uses `--ds-border`. Brand and semantic hues stay constant across themes. Contrast per token pair in dark
theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the column layout
applies, which is usable on its own. `aria-orientation` is standard in all three engines. Chrome, Safari and Firefox were
not run in a browser in this session.

## Comparable systems surveyed

- Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/): learned, not used.
- Radix Primitives tabs (https://www.radix-ui.com/primitives/docs/components/tabs): learned, not used.
- GOV.UK Design System tabs (https://design-system.service.gov.uk/components/tabs/): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

Vertical orientation is a property of the tab list, so the APG orientation attribute and the Up and Down keys are used
rather than a separate component. Automatic activation matches the horizontal tabs record.

## Gaps (named, not closed)

- Long labels are not truncated with an ellipsis and a tooltip; the label wraps.
- Manual activation is not offered (see the horizontal tabs record).
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
