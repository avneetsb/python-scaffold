# Research: cards (self-contained block, title heading, body, optional footer, announced loading and error)

Bead: scaffold-rx1.4.11.5 (catalog component Cards). Fetched 2026-12-12 with curl; every quote below was checked against
the fetched text.

## Sources and quotes

Standards:

- MDN `<article>`, https://developer.mozilla.org/en-US/docs/Web/HTML/Element/article: "The `<article>` HTML element represents
  a self-contained composition in a document, page, application, or site, which is intended to be independently
  distributable or reusable"; the examples include "a product card".
- WCAG 4.1.3 Status Messages, https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html: "status messages can be
  programmatically determined through role or properties such that they can be presented to the user by assistive
  technologies without receiving focus."

Design systems (learned, not used):

- Primer Card, https://primer.style/components/card: "Card is a styled container component that groups related content."
  Its rule for actions: "Do not wrap the entire Card in a link or button, or add an onClick handler to the Card container."
- Carbon Tile, https://carbondesignsystem.com/components/tile/usage/: "Tiles are simple and foundational. Cards can be very
  complex." Carbon also says "Carbon does not have a card pattern" and links out to a pattern library.
- Ant Design Card, https://ant.design/components/card: "A card can be used to display content related to a single
  subject." The loading prop: "Shows a loading indicator while the contents of the card is being fetched."
- Bootstrap Card, https://getbootstrap.com/docs/5.3/components/card/: "A card is a flexible and extensible content
  container. It includes options for headers and footers".

## Findings and decision

1. The root is an `article` named by its title (Primer, MDN): one self-contained item, labelled so a screen reader can name it.
2. The title is a real heading; the footer renders only when a footer is supplied (Bootstrap offers optional footers; the
   test pins "no footer when none is given").
3. The card does not become a button. Whole-card activation is the separate Interactive Cards component. Primer warns
   against wrapping a card in a link or button, so Cards keeps its footer actions as ordinary controls.
4. Loading replaces the body with a `status` region and sets `aria-busy` on the article (WCAG 4.1.3). Error replaces the
   body with an `alert` region. The footer hides while loading, so no action is offered on stale content.
5. An empty body says "No summary yet." rather than rendering an empty paragraph.
6. Padding grows at the `md` container breakpoint (Carbon: tiles "respond to the grid"; here the container, not the
   viewport, decides).

## States

- Default, empty (body blank), loading, error: implemented.
- Disabled: not applicable. A card is a container; its footer controls carry their own disabled state.
- Invalid: not applicable. The card takes no input.

## Comparable systems surveyed

Primer, Carbon, Ant Design, Bootstrap (all learned, not used). Material Design 3 cards were not used: the fetched page
did not contain card text.

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: cards`. At the `md` container breakpoint (640 px) the
article padding rises from `--ds-space-4` to `--ds-space-5`. Below that the card keeps the `ds-card` class padding.

## Dark-theme token mapping

Surface `--ds-surface`, border `--ds-border` (through `ds-card`), text `--ds-text`. Brand and semantic hues are not used,
so the card flips with `[data-theme="dark"]` only.

## Browser notes

- Container queries: caniuse "CSS Container Queries (Size)" lists Chrome 106 to 158 as "Supported", Firefox 110 to 161 as
  "Supported", Safari 16.0 to 27.1 as "Supported" (https://caniuse.com/css-container-queries, fetched 2026-12-12).
- `article`, `h3`, `footer`, `role="status"` and `role="alert"` are standard; no browser gap is assumed. Cross-engine
  checks are in scaffold-rx1.2.16.

## Gaps (named, not closed)

- The Material 3 card guidance was not retrieved in full; the decision does not depend on it.
- Contrast of the body text on the card surface is checked in the token pass (scaffold-rx1.2.1), not here.
- The footer's action density and wrapping at 360 px are checked in the responsive pass (P5), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 3 source-attributed, 1 found in a cited page.
- Review: manually reviewed in batch 3 (plan/evidence-2026-12-13-h3-batch3*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
