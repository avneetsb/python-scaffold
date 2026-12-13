# Research: percentage inputs (suffix, stored decimal, text versus number, slider versus exact entry)

Bead: scaffold-rx1.4.3.6 (catalog component Percentage Inputs). Retrieved 2026-12-12 with web_search (three queries),
within the K3 budget.

## Sources and quotes

Affix and quantity (learned, not used):

- USWDS input prefix and suffix, https://designsystem.digital.gov/components/input-prefix-suffix/: prefixes and suffixes
  fit commonly understood symbols (paraphrase) such as "%"; "Input cannot include units" when the affix carries the unit.
- Open Water number field, https://design.flouvia.com/guidelines/number-field: "A percentage: a discount, a commission"
  uses a percentage number field; "A slider, if the exact value matters" is the wrong choice.
- Aceve numeric input, https://aceve.design/numeric-input: "A value that's only made of digits, like a code or a phone
  number, goes in a text field"; a quantity takes a number field.

Stored value and display (learned, not used):

- Nord number field, https://nordhealth.design/components/number-field: `style: "percent"` displays a fraction "as a
  percentage. The stored value stays a decimal (for example `0.5` shows as 50%)"; the inner control is "a text input
  with `inputmode`", not `type="number"`.
- Stack Overflow percent display,
  `type="number"` shows decimals, not percentages, so display needs code.

Text versus number (learned, not used):

- zanlib number inputs, https://zanlib.dev/blog/number-inputs-in-react/: `type="text"` "is generally favored even for
  pure number inputs"; `min`, `max` and `step` "don't constrain typed or pasted input".

Slider versus exact entry (learned, not used):

- accessibility.build slider, https://accessibility.build/guides/accessible-slider: a slider suits "a percentage" when
  the range matters; one that people need to enter exactly (paraphrase) needs "a text input".
- Home Assistant slider, https://contributors.home-assistant.io/design/components/slider/: sliders are not for values
  "that people need to enter exactly".
- NN/G slider rules, https://www.nngroup.com/articles/gui-slider-controls/: sliders work "when the specific value does
  not matter to the user".

## Findings and decision

1. Entry: a text input with `inputmode="decimal"` for an exact percentage (Nord, zanlib, Aceve).
2. Affix: the `%` shown as a suffix (USWDS), kept outside the stored value.
3. Stored value: a decimal (for example 0.5 for 50%) with display formatting done separately (Nord).
4. Range: clamp to the closed range 0 to 100 in code, because `min`/`max` do not constrain typed input (zanlib).
5. No slider for an exact percentage (Open Water, accessibility.build, NN/G).

## Conflict and choice

- A slider is the visual choice for a percentage, but the exact value is what this field records. Choice: text entry
  with clamping. A slider is a separate component for approximate choices (scaffold-rx1.4.x dual-thumb and range
  sliders).

## Comparable systems surveyed (learned, not used)

- USWDS, Open Water Design, Nord Design System, Aceve Design System, zanlib, accessibility.build, Home Assistant, NN/G,
  Stack Overflow.

## Gaps (named, not closed)

- The locale percent format (for example a space before % in some locales) is not set by the component; the research did
  not verify a locale rule.
- Screen-reader reading of the `%` suffix is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 2 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 6 (plan/evidence-2026-12-13-h3-batch6*.txt); unmatched quotes classified there as UI copy or corrected.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
