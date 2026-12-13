# Research: control groups (switch, checkbox and slider in one named group)

Bead: scaffold-rx1.4.20.2 (catalog component Control groups). Retrieved 2026-12-12: each page below was fetched with
curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C APG switch pattern (https://www.w3.org/WAI/ARIA/apg/patterns/switch/): "A switch is an input widget that allows
  users to choose one of two values: on or off"
- W3C APG checkbox pattern (https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/): "When the checkbox has focus, pressing
  the Space key changes the state of the checkbox."
- MDN ARIA group role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/group_role): "The
  group role identifies a set of user interface objects that is not intended to be included in a page summary or table
  of contents by assistive technologies."
- MDN fieldset element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset): "The <fieldset>
  HTML element is used to group several controls as well as labels"
- W3C WCAG 2.1, Understanding target size (https://www.w3.org/WAI/WCAG21/Understanding/target-size.html): "The size of
  the target for pointer inputs is at least 44 by 44 CSS pixels except when:"
- W3C WCAG 2.2, Understanding target size (minimum) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html):
  "The size of the target for pointer inputs is at least 24 by 24 CSS pixels"
- MDN CSS container queries (https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries):
  "Container queries are an alternative to media queries"

## Systems surveyed (learned, not used)

- MDN group role page: "Most closely related to HTML's <fieldset> element, the group document structure role is used to
  identify a set of user interface objects".

No code is copied from any surveyed system; each is read for behaviour and wording only.

## Findings and decision

1. Each row keeps the kernel's native semantics: the switch is a `button` with `role="switch"` and `aria-checked`
   (APG switch), the checkbox is a native input toggled by Space (APG checkbox), and the slider is a native range input
   (see range-sliders.md). The module composes the kernels and adds no new control.
2. The rows form one named group: a `role="group"` element labelled with the surface title. The group role is the ARIA
   equivalent of a fieldset (MDN group role, MDN fieldset). A `<fieldset>` is not used because the kernels render
   their own labels and the surface already provides the heading.
3. Pointer target: WCAG 2.1 target size (AAA, 2.5.5) asks for 44 by 44 CSS pixels; the design-system rule is the same
   44 px minimum. The kernel switch (40 by 22 px) and checkbox (16 px) are smaller than that, so each row's label is set
   to `min-height: 44px` and is the pointer target, as the label is wired to its control. WCAG 2.2 target size (minimum,
   2.5.8) sets 24 by 24 CSS pixels; the 44 px rule is stricter and is the one this record follows.
4. Responsive: the root is an inline-size container named "control-groups"; the row gap grows from 12px to 16px at the
   md breakpoint (640px), built with `containerRule` from kernels/responsive.ts. The container query is named, so the
   gap follows the component width, not the viewport (MDN container queries).

## States

Default renders the three rows with the given labels; the switch starts off, the checkbox unchecked, and the slider at
`sliderDefault`. Each row is interactive and keeps its own state. Disabled is not a prop of this component: the kernels
accept `disabled`, but the catalog module does not expose it, so disabled is not a state of this record. Loading, empty
and error do not apply: the rows are static inputs with no data to load or fail.

## Dark-theme token mapping

Row labels take `--ds-text` (kernel label colour), the switch track takes `--ds-surface-sunken` and `--ds-border-strong`,
and the surface takes `--ds-surface` from the shared surface. Those tokens flip under `[data-theme="dark"]`. The brand
accent (`--ds-color-brand-600`) is the checked state and does not change between themes. Light and dark stories wrap
the component in `data-theme`. Contrast per token pair in dark theme is not measured in this record.

## Gaps (named, not closed)

- The kernel switch and checkbox are drawn smaller than 44 px; the 44 px target is the label row, not the drawn control.
  A kernel change (sizing the switch and checkbox to 44 px) would remove that reliance. Not made here (kernels are out of
  scope for this family).
- `disabled` is not exposed by the module, so the disabled appearance is not verified here.
- Keyboard behaviour (Space on the switch and checkbox, arrow keys on the slider) comes from the kernels and is tested
  in their own tests; the module test asserts the switch state change on activation only.
- Cross-engine rendering of the container query is verified in the browser matrix pass, not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
