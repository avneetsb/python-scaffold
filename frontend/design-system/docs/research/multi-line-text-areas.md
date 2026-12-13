# Research: multi-line text areas (resize, counter, reflow, 16 px text)

Bead: scaffold-rx1.4.2.2 (catalog component Multi-line Text Areas). Retrieved 2026-12-12 with web_search (three
queries), within the K3 budget.

## Sources and quotes

Purpose and configuration (learned, not used):

- UAE Design System textarea, https://designsystem.gov.ae/docs/components/textarea: `resize` values are `vertical`
  (default), `horizontal`, `both`, `none` or `auto`; `auto` removes the handle and grows the field with its content.
- Singapore Government Design System textarea, https://designsystem.tech.gov.sg/components/textarea: "Use textareas for
  responses that may need more than one line."; hint text is the default, and the character count is set with
  `maxlength`.
- Open Components accessible textarea, https://opencomponents.dev/docs/components/textarea: the name comes from the
  `<label>`, never the placeholder; the role is `textbox` with `aria-multiline` implied.

Counter (learned, not used):

- GOV.UK character count, https://design-system.service.gov.uk/components/character-count/ and USWDS character count,
  https://designsystem.digital.gov/components/character-count/: use a count only with a reason (evidence of over-long
  entries, or a legal or technical limit); "Always test your service without a character count first."
- Auric Artisan textarea counter, https://auricartisan.com/accessibility-patterns/textarea-counter/: the count sits in
  the field's description and is read on focus; a separate polite message speaks only at 50, 20 and 0 characters left,
  so typing is not interrupted.

Size and reflow (learned, not used):

- 02UI textarea, https://02ui.com/components/textarea/: the box starts at the expected answer's height; text is at least
  16 px (iOS zoom); the border is at least 3:1 contrast (WCAG 1.4.11).
- W3C Understanding 1.4.10 Reflow, https://w3c.github.io/wcag/understanding/reflow.html: content reflows at 320 CSS px
  without two-dimensional scrolling.
- MDN resize, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/resize: `resize` sets whether the
  user can drag the handle.

## Findings and decision

1. Resize: default vertical resize with a minimum height that matches the expected answer; `resize: auto` is not used
   because it removes the handle that some users rely on (02UI, MDN).
2. Label and name: a visible `<label>` only; the placeholder is never the name (Open Components).
3. Counter: off by default; when `maxLength` is set, the count sits in the description and speaks only at the thresholds
   above (GOV.UK, USWDS, Auric Artisan).
4. Size and reflow: 16 px text; the field reflows at 320 CSS px (WCAG 1.4.10).

## Comparable systems surveyed (learned, not used)

- UAE Design System, Singapore Government Design System, Open Components, GOV.UK Design System, USWDS, Auric Artisan,
  02UI, W3C WCAG, MDN.

## Gaps (named, not closed)

- Rich-text editing and auto-grow height measurement are out of scope; the auto-grow path is not shipped.
- Reflow behavior is verified in the cross-engine pass (scaffold-rx1.2.16), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
