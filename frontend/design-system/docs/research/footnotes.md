# Research: footnotes (numbered notes in an ordered list, a back link to each reference, 44 px back target)

Bead: scaffold-rx1.4.11.3 (catalog component Footnotes). Fetched 2026-12-12 with curl; quotes checked against the fetched
text.

## Sources and quotes

Standards:

- WAI DPUB-ARIA 1.1, https://www.w3.org/TR/dpub-aria-1.1/: "The doc-footnote role is only for representing individual notes
  that occur within the body of a work." and "A reference to a footnote or endnote, typically appearing as a superscripted
  number or symbol in the main body of text." (doc-noteref).
- WCAG 2.5.5 Target Size (Enhanced), https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html: "at least 44 by 44
  CSS pixels".

Comparable renderers (learned, not used; these are documentation renderers, not design systems):

- GitHub Docs, Basic writing and formatting syntax,
  https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax:
  "The position of a footnote in your Markdown does not influence where the footnote will be rendered." and "the footnote
  will still render at the bottom of the Markdown."
- Pandoc Manual, https://pandoc.org/MANUAL.html: footnotes are a supported extension of Markdown input (the manual lists
  "footnotes" among its extensions).

## Findings and decision

1. Notes render in source order as an `ol` inside a labelled region. The numbers come from the list, so the component does
   not renumber by hand. This matches GitHub: the rendered order is independent of where the reference sits.
2. Each note ends with a "Back" link to `#ref-<id>`, the way footnote conventions return to the body. The link is 44 by 44
   px (WCAG 2.5.5).
3. The DPUB `doc-footnote` and `doc-noteref` roles are not applied. The native `ol` already carries list semantics. The DPUB
   roles were not tested in the three engines here; that is a named gap, not a conformance claim.
4. Empty notes say "No notes." and render no list.
5. The `footnoteNumbers` helper keeps the first-reference numbering rule for callers that number references themselves; the
   component does not use it.

## States

- Default, empty: implemented.
- Loading, error, disabled, invalid: not applicable (static notes; no input; no fetch).

## Comparable systems surveyed

GitHub Docs, Pandoc, DPUB-ARIA (learned, not used). None is a component library; the decision is the rendering convention.

## Responsive behaviour

The root is `containerType: inline-size` with `containerName: footnotes`. At `md` each note has `--ds-space-2` block padding.

## Dark-theme token mapping

Text `--ds-text`; the link inherits the text colour and its underline carries the link cue (WCAG 1.4.1 is met by the
underline, not by colour alone).

## Browser notes

- `section`, `ol`, `li`, `a` with `display: inline-flex` are standard in all three engines.
- Container queries: Chrome 106+, Safari 16.0+, Firefox 110+ (https://caniuse.com/css-container-queries, fetched
  2026-12-12).

## Gaps (named, not closed)

- The superscript reference marker in the body of text is not rendered here: this component renders the notes, not the
  references. Callers add `doc-noteref` links; that wiring is not part of this leaf.
- `footnoteNumbers` is a helper with no caller inside this component.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
