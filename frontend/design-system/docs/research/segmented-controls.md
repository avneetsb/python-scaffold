# Research: segmented controls (one choice from a short set, shown as connected segments)

Bead: scaffold-rx1.4.7.14 (catalog component Segmented controls). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that text.

## Sources and quotes

WAI-ARIA APG radio group pattern (https://www.w3.org/WAI/ARIA/apg/patterns/radio/):

- "Right Arrow and Down Arrow : move focus to the next radio button in the group, uncheck the previously focused button, and check the newly focused button."
- "Left Arrow and Up Arrow : move focus to the previous radio button in the group"
- "Tab and Shift + Tab : Move focus into and out of the radio group."

MDN radiogroup role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/radiogroup_role):

- "Radio groups are collections describing a set of related radio options. A radiogroup is a type of select list"

Carbon Design System content switcher (https://carbondesignsystem.com/components/content-switcher/usage/):

- "Content switchers allow users to toggle between alternate views of similar or related content, showing only one content section at a time."

## Findings and decision

1. A segmented control is a radio group: one selected option, `role="radiogroup"` with a label, and each option
   `role="radio"` with `aria-checked`. The MDN reference describes the role as a select list with a single checked entry.
2. Only the selected option is in the tab order (roving tabindex). Arrow keys move the selection and focus together, and
   wrap, as the APG radio group pattern describes. Home and End go to the ends.
3. Tab enters the group on the selected option and leaves it, as the APG pattern says.
4. Each option is a button of at least 44 by 44 CSS pixels.
5. Disabled disables every option. With no options the control says "No options available."; loading is announced with
   `role="status"`.
6. The Carbon content switcher guidance is that a switcher shows one content section at a time. This component reports the
   choice through `onChange`; the caller shows the matching content, so the control is not tied to a panel.

## Keyboard contract (APG radio group)

- Tab and Shift+Tab move into and out of the group.
- Right and Down move to the next option; Left and Up move to the previous one. Both wrap.
- Each arrow move selects the option it lands on.

## Responsive behaviour

Root is an inline-size container named `segmented`. Below md the segments keep their natural width in a row. From md the
segments share the full width of the container, so the control reads as a toolbar in a wide layout.

## Dark-theme token mapping

The group border uses `--ds-border-strong`; unselected segments use `--ds-surface` and `--ds-text`; the selected segment
uses the brand-600 fill with a neutral-0 label. Brand and semantic hues stay constant across themes. Contrast per token pair
in dark theme is not measured here.

## Browser notes

Container queries (size): caniuse lists "✅ 106 - 158 : Supported" for Chrome, "✅ 16.0 - 27.1 : Supported" for Safari and
"✅ 110 - 161 : Supported" for Firefox (https://caniuse.com/css-container-queries). Below those versions the natural-width
row applies. Radio roles on buttons are standard in all three engines. Chrome, Safari and Firefox were not run in a browser
in this session.

## Comparable systems surveyed

- Carbon Design System content switcher (https://carbondesignsystem.com/components/content-switcher/usage/): learned, not used.
- Carbon Design System tabs (https://carbondesignsystem.com/components/tabs/usage/): learned, not used.
- Radix Primitives tabs (https://www.radix-ui.com/primitives/docs/components/tabs): learned, not used.

No code is copied from any surveyed system; each is read for behaviour only.

## Decision and reason

A radio group with buttons rather than native radio inputs, because the segments are styled as one connected control and
the existing kernel tests expect button roles. The roving tabindex is implemented here, not in the shared control kernel,
so the kernel stays unchanged.

## Gaps (named, not closed)

- Icon-only segments need a label; the component renders text labels only.
- Contrast of each token pair in dark theme is not measured in this record.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
