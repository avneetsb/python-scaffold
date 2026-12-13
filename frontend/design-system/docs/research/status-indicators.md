# Research: status indicators (a dot and a word for a job state, a polite status region, no guess for an unknown state)

Family: scaffold-rx1.4.10 (Badges, tags, chips, avatars). Bead: scaffold-rx1.4.10.3 (catalog component Status indicators).
Retrieved 2026-12-12 with bash (curl) full-page reads; text extracted from the HTML.

## Sources and quotes

Atlassian lozenge usage (read in full, 2026-12-12, https://atlassian.design/components/lozenge/usage/):

- "A lozenge is a prominent, compact label used to communicate a meaningful attribute that affects how people understand,
  prioritize or act on an object."
- "Use lozenges for workflow status, system state, priority, permissions, or promotional labels."
- "Lozenges are non-interactive."

Primer Label and StateLabel (read in full, 2026-12-12, https://primer.style/product/components/state-label/ and
https://primer.style/product/components/label/):

- "StateLabel is used for rendering the status of an issue or pull request."
- "A label is a piece of text that is visually stylized to differentiate it as contextual metadata. It can be used to add
  a status, category, or other metadata to a design."

GOV.UK Design System tag (read in full, 2026-12-12, https://design-system.service.gov.uk/components/tag/):

- "Do not use colour alone to convey information, because it’s not accessible."

WCAG 2.2 Understanding 4.1.3 Status Messages (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "Let assistive technology notify users about status
changes that don't take focus."

WCAG 2.2 Understanding 1.4.1 Use of Color (read in full, 2026-12-12,
https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Use information in addition to color, such as shape or
text, to convey meaning."

## Findings and decision

1. A status indicator is non-interactive (Atlassian lozenge: "Lozenges are non-interactive."), so it is a `span` with a
   role, not a button.
2. The state is said in words ("Running", "Passed", "Failed", "Pending"). The dot is decorative and hidden from assistive
   technology, so colour is not the only signal (WCAG 1.4.1, GOV.UK).
3. The indicator is a `role="status"` region. A change of status is announced without moving focus (WCAG 4.1.3).
4. An unknown kind falls back to "Pending". The existing `statusDescriptor` rule is kept: a status the component does not
   know is shown as not yet known, not as a guess.
5. A null status says "No status reported". Showing "Pending" for a missing status would claim a job is queued when no
   state was given, so the empty case is named separately.
6. Atlassian and Primer both use a label for status; Atlassian's lozenge is for important attributes, which is the use
   here (a job's state). Descriptive categories go to tags, not here.

## Conflict and choice

- Filled lozenge with a colour background (Atlassian, Primer `StateLabel`) versus a dot with text. Choice: a dot and text
  with no coloured background, so the tone stays a small accent and the text colour is `--ds-text` in both themes (the
  contrast of the text does not depend on the hue).
- Unknown kind: fall back to "Pending" (existing rule) versus show "Unknown". Choice: "Pending", kept because the
  existing tests and the job model use it.

## Comparable systems surveyed (learned, not used)

- Atlassian lozenge (read in full), Primer Label and StateLabel (read in full), GOV.UK tag (read in full, for the
  colour rule), WCAG 4.1.3 and 1.4.1 (read in full).

## Responsive behaviour

- The root is an inline-size container named `status-indicators`. Below `md` (640px) the label is `--ds-text-xs`. At
  `md` and above it is `--ds-text-sm` with a larger gap. The rule is built with
  `containerRule("status-indicators", "md", ...)`.

## Dark-theme token mapping

- Label text: `--ds-text` (flips with the theme). Dot colours are the semantic hues, constant across themes (D4):
  info `--ds-color-info-600`, success `--ds-color-success-600`, danger `--ds-color-danger-600`, neutral (pending or
  no status) `--ds-text-muted`.

## Browser notes

- Container queries (size): caniuse (https://caniuse.com/css-container-queries, read 2026-12-12) lists Chrome
  "106 - 158 : Supported", Safari "16.0 - 27.1 : Supported" and Firefox "110 - 161 : Supported". Below these the base
  small label applies.
- `role="status"` is supported in all three engines.

## States

- Running, passed, failed, pending (the four kinds), unknown kind (shown as pending), no status (null: "No status
  reported").
- Error maps to "Failed" (the failed kind). Loading maps to "Running" (the running kind). Disabled and invalid do not
  apply: a status is not a control and any kind is accepted or falls back.

## Gaps (named, not closed)

- The announcement timing of a status change is verified in the cross-engine pass (P5), not here.
- A visible spinner for "Running" is not built; the dot and the word carry the state.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 7 of 7 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
