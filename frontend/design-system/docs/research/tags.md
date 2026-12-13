# Research: tags (editable labels, add on Enter, named remove controls, visible reason for a rejected duplicate, 44px targets)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.4 (catalog component Tags).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML. The tag-inputs record
(scaffold-rx1.4.6.6, `tag-inputs.md`) holds the longer input-side research; this record covers the tag set itself.

## Sources and quotes

Web Awesome tag input (https://webawesome.com/docs/components/tag-input/). Not re-read this session: these quotes are
carried from the earlier read recorded in `tag-inputs.md` (scaffold-rx1.4.6.6):

- "Duplicate tags are ignored by default."
- "Tell people why a tag was rejected. Rejecting a tag produces no message of its own."
- "The tags are exposed to assistive technology as a list, and each tag's remove button is labeled."

Atlassian tag usage (read in full, 2026-12-12, https://atlassian.design/components/tag/usage/):

- "Tags work best for lower priority metadata such as"
- "Don't use tags for people."
- "Don’t use tags to communicate status" (sub-heading of the usage guidance)

Carbon Design System tag accessibility (read in full, 2026-12-12,
https://carbondesignsystem.com/components/tag/accessibility/):

- "Dismissible tags are in the tab order and receive focus around the close icon. Pressing Enter or Space will dismiss
  the tag."
- "Do not nest buttons within the operational tag."

GOV.UK Design System tag (read in full, 2026-12-12, https://design-system.service.gov.uk/components/tag/):

- "Tags are only used to indicate a status. Do not make a tag interactive by making it into a link or button."

WCAG 2.2 Understanding 4.1.3 Status Messages (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "Let assistive technology notify users about status
changes that don't take focus."

WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): "Make custom targets at least 44 by 44 pixels."

## Findings and decision

1. A tag categorises an object. Atlassian puts tags below lozenges (status) and avatars (people); GOV.UK says tags
   indicate status. This component is for categories the user edits, so it does not present status.
2. Each tag is a list item with its own named remove control ("Remove design"). The set is a `role="group"` with the
   label prop as its name (Web Awesome: the tags are a list; each remove control is labelled).
3. Enter adds a normalised tag (trimmed, lower-cased); a duplicate or an empty entry is not added. This is the existing
   `normaliseTag` contract, kept.
4. A rejected duplicate is explained in visible text ("\"Design\" is already a tag."), not dropped silently (Web Awesome:
   "Tell people why a tag was rejected."). The input gets `aria-invalid` and `aria-describedby` pointing at that text.
5. The explanation is a `role="status"` message, so assistive technology announces it without moving focus (WCAG 4.1.3).
6. The remove target and the input are at least 44 by 44 CSS pixels (WCAG 2.5.5, the project rule).
7. Empty: with no tags, "No tags yet." is shown and no remove control is drawn.

## Conflict and choice

- Carbon keeps each dismissible tag in the Tab sequence and reserves Enter or Space for the close icon. Web Awesome uses
  arrow keys with one stop. Choice: native buttons in Tab order (Carbon); arrow-key navigation across tags is a named gap.
- Atlassian: "Don't use tags for people." People are shown with avatars (avatars.md), so this component takes free
  labels only.

## Comparable systems surveyed (learned, not used)

- Web Awesome tag input (quoted from the earlier read), Atlassian tag (read in full), Carbon tag (read in full), GOV.UK
  tag (read in full), WCAG 4.1.3 and 2.5.5 (read in full).

## APG keyboard contract

- Tab: moves through each remove button and then to the add field (native order; there is no APG pattern for a
  free-text tag set, so the Carbon dismissible-tag model is used).
- Enter on a remove button: removes that tag (native button activation).
- Enter in the add field: adds the normalised draft or shows the duplicate message.

## Responsive behaviour

- The root is an inline-size container named `tags`. Below `md` (640px) tags stack in a column; at `md` and above they
  flow in a wrapped row. The rule is built with `containerRule("tags", "md", ...)`.

## Dark-theme token mapping

- Tag surface `--ds-surface-muted`, border `--ds-border`, text `--ds-text`, remove control `--ds-text-muted`.
- Add field: surface `--ds-surface`, border `--ds-border-strong`. Invalid border and rejection text:
  `--ds-color-danger-600`. Empty-state text: `--ds-text-muted`. All flip with `[data-theme="dark"]`.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  column layout applies.
- `aria-describedby` and `aria-invalid` are supported in all three engines.

## States

- Default (tags present), empty ("No tags yet."), disabled (remove controls and the add field disabled), invalid
  (rejected duplicate: `aria-invalid` and visible message; cleared when the user types again or a tag is added).
- Loading and error do not apply: the tags are supplied by the caller and there is no fetch.

## Gaps (named, not closed)

- Arrow-key navigation across tags, and Backspace or Delete to remove a focused tag (Web Awesome) are not implemented.
- The announcement wording is verified in the cross-engine pass (P5), not here.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
