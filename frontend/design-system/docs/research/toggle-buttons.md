# Research: toggle buttons (aria-pressed state, fixed label, state without color alone, toggle versus switch)

Bead: scaffold-rx1.4.1.6 (catalog component Toggle Buttons). Retrieved 2026-12-12 with web_search. Calls for this
record: one (three queries), within the K3 budget of 8.

## Sources and quotes

Pattern and label (this pass; learned, not used):

- W3C APG button pattern, https://www.w3.org/WAI/ARIA/apg/patterns/button/: a toggle button is "a two-state button that
  can be either off (not pressed) or on (pressed)", and "it is critical the label on a toggle does not change when its
  state changes".
- MDN aria-pressed, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed:
  the value is "tri-state", meaning "true, false, mixed, or undefined".
- Inclusive Components, https://inclusive-components.design/toggle-button/: a toggle uses aria-pressed as progressive
  enhancement, for example "Notify by email" with aria-pressed="true".

State without color alone (this pass; learned, not used):

- Carbon toggle accessibility, https://www.carbondesignsystem.com/building-blocks/core/components/toggle/accessibility:
  the default toggle "uses both color and text to indicate on or off"; a small toggle adds a tickmark to the on state
  "so that ... the on/off state can be distinguished without relying on use of color." Keyboard: "Pressing Enter or
  Space changes the toggle's state between off and on."
- Apple Human Interface Guidelines, https://developer.apple.com/design/human-interface-guidelines/toggles.md: buttons
  that behave like toggles use "a different appearance for each state."

Toggle versus switch (this pass; learned, not used):

- Visa switch usage, https://design.visa.com/components/switch/usage/: a switch is for "settings that have an on/off or
  true/false state"; "To switch between content views. Use a toggle button instead."
- Material Design 3 switch, https://m3.material.io/components/switch/guidelines: "The effects of a switch should start
  immediately, without needing to save."

## Findings and decision

1. Semantics (toggle-buttons refine bead): a button with aria-pressed true or false; the label does not change between
   states (APG). The mixed value is not used unless the group is partially pressed (MDN).
2. State cue (toggle-buttons refine bead): the pressed state is shown by more than color, using a fill plus a tickmark
   or icon change (Carbon, Apple).
3. Keyboard (toggle-buttons refine bead): Enter and Space flip the state (Carbon, APG).
4. Use (toggle-buttons refine bead): a toggle button switches between content views or applies a mode; a setting that
   takes effect at once with a yes or no meaning is a switch, not a toggle button (Visa, M3).

## Comparable systems surveyed (learned, not used)

- W3C APG, MDN, Inclusive Components (accessibility references); Carbon Design System and Apple Human Interface
  Guidelines (design systems and platform guidelines); Visa Product Design System and Material Design 3 (design
  systems). Four of the six are design systems or platform guidelines.

## Gaps (named, not closed)

- The tickmark glyph and the fill color come from the token set; the research does not fix their values.
- Group-level mixed state is not designed here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
