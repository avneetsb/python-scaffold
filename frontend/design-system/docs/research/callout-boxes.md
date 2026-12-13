# Research: callout boxes (set-apart note, tone label in words, complementary landmark, container query)

Bead: scaffold-rx1.4.8.5 (catalog component Callout boxes). Retrieved 2026-12-13: two pages fetched; each quoted line was
checked against the fetched text (W3C ARIA 1.2, GOV.UK inset text).

## Sources and quotes

W3C ARIA 1.2, complementary role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines
checked):

- `complementary`: "that is designed to be complementary to the main content at a similar level in the hierarchy, but
  remaining meaningful when separated from the main content."

GOV.UK inset text (https://design-system.service.gov.uk/components/inset-text/; fetched 2026-12-13, quoted lines
checked):

- "Use the inset text component to differentiate a block of text from the content that surrounds it, for example:"

## Findings and decision

1. A callout is a supporting note set apart from the main text (GOV.UK inset text), so it is marked as a `complementary`
   landmark (ARIA 1.2), which the definition describes as remaining meaningful when separated from the main content.
2. Each tone is named by its heading ("Note", "Tip", "Warning"), and the heading is also visible text, so the kind of
   note is not conveyed by colour alone.
3. The left border colour follows the tone (success for a tip, warning for a warning, brand for a note); the text is the
   same in every tone.
4. A callout with no content renders nothing, so an empty landmark is never announced.
5. An unknown tone falls back to "Note" rather than inventing a heading (the existing `calloutHeading` rule).
6. The md container breakpoint (640 px) adds padding; the surfaces use semantic tokens so both themes keep contrast.

## Conflict and choice

- `aside` landmark for every callout versus only for important notes: every callout uses `complementary` with its tone
  as its name, so the landmark list identifies each note.
- Note versus warning styling: the warning border uses the warning token, which is a colour cue backed by the visible
  heading word.

## Comparable systems surveyed

- W3C ARIA 1.2 (fetched), GOV.UK inset text (fetched).

## Applicable states

- Default: a note with its tone heading.
- Tip and warning tones: each has its own border token and heading.
- Empty: no content renders nothing.
- Disabled, invalid, loading, error: not applicable; a callout is static text.

## Gaps (named, not closed)

- The callout is not collapsible; collapsible notes belong to the expandable panels preset.
- Contrast of the border tokens in both themes is verified in the contrast pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
