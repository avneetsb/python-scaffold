# Research: radio cards (real radio in a wrapping label, whole-card target, focus ring, no nested controls)

Bead: scaffold-rx1.4.4.5 (catalog component Radio Cards). Retrieved 2026-12-12 with web_search (three queries), within
the K3 budget.

## Sources and quotes

Structure and naming (learned, not used):

- Auric Artisan radio cards, https://auricartisan.com/accessibility-patterns/radio-cards/: "Each card is a label wrapped
  around a real radio button, so a click anywhere on it chooses the plan and the arrow keys move between plans as they
  do in any radio group"; the radio is "named by the plan and its price and described by its features".
- Pluma OptionCard, https://pluma.customer.io/components/option-card/accessibility: the native input is "visually
  hidden" inside a wrapping `label`, so the whole card "surface a click target for the input".
- amezquita SelectableCard, https://design.amezquita.dk/components/selectable-card: use cards "when each choice needs a
  description or a price to decide; otherwise use Radio or Checkbox"; "Don't put links or buttons inside a card; the
  whole card is a label".
- vocab.design selection card, https://vocab.design/selection-card: "the tile is the control. The whole rectangle is the
  hit area".

Nested controls and group (learned, not used):

- Volvo selectable cards, https://designsystem.volvocars.com/web/components/selectable-cards/: "Interactive elements
  inside a CSS-only wrapper are not accessible"; use the component when interactive content is needed.
- Kamod selectable card, https://kamod-ch.github.io/kamod-ui/docs/selectable-card/installation/: a card-shaped native
  radio option for `RadioGroup`; "The hidden input carries" the semantics.
- Tactile choice card, https://tactileui.dev/parts/choice-card: the group is a `fieldset` with a `legend`; "a group is a
  native radio group and posts with the form".

## Findings and decision

1. Native radio inside a wrapping `label`; the whole card is the hit area (Auric, Pluma, vocab.design).
2. The radio is named by the option title and its price; features are described (Auric).
3. A visible focus ring on the card when the hidden radio has focus (Auric keyboard rules; hidden input would otherwise
   lose focus visibility).
4. Use cards only when a description or price helps the decision; otherwise use the radio buttons component (amezquita).
5. No links or buttons inside a card (amezquita, Volvo).
6. Group is a `fieldset` with `legend` and native radios that post with the form (Tactile).

## Conflict and choice

- A visually hidden input (Pluma) versus a visible native radio (vocab.design) inside the card: choice is a visually
  hidden native radio with a visible focus and checked indicator on the card, so the whole card remains the target and
  the radio keeps its native semantics.

## Comparable systems surveyed (learned, not used)

- Auric Artisan, Pluma Design System, amezquita Design System, vocab.design, Volvo Cars Web Design System, Kamod UI,
  Tactile UI Kit.

## Gaps (named, not closed)

- Focus-ring contrast on the card is checked against WCAG 2.4.7 in the token pass (scaffold-rx1.2.x), not here.
- Arrow-key movement across engines is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
