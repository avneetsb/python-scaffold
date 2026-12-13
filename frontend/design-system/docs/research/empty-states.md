# Research: empty states (system status, a learning cue, a direct next step, no silent blank, container query)

Bead: scaffold-rx1.4.8.6 (catalog component Empty States). Retrieved 2026-12-13: NN/g "Designing Empty States in Complex
Applications" fetched; each quoted line was checked against the fetched text.

## Sources and quotes

NN/g Designing Empty States in Complex Applications (https://www.nngroup.com/articles/empty-state-interface-design/;
fetched 2026-12-13, quoted lines checked):

- "The default of an empty space is to simply remain empty: Display no content to the user until the space has been
  configured or personalized."
- "it ultimately creates confusion and decreases user confidence"
- "Empty states provide opportunities for designers to communicate system status, increase learnability of the system,
  and deliver direct pathways for key tasks."
- "Provide direct pathways for getting started with key tasks"
- "A brief system message within the content area at completion of the process"
- "Inaccurate system-status messages for empty states are particularly harmful."

## Findings and decision

1. An empty state says why the list is empty and gives a system message, not a silent blank (NN/g: the default of an empty
   space "is to simply remain empty", which "creates confusion").
2. The next step is a direct control named by its action ("Create a project"), which NN/g frames as a direct pathway for
   the key task.
3. The section is named by its visible heading (`aria-labelledby`), so assistive technology hears the reason for the
   empty list, not a generic "Empty" label. The earlier `aria-label="Empty"` is replaced.
4. The explanation is a body paragraph (`description`), which closes the gap recorded in the earlier version of this
   record: the preset now states why the list is empty.
5. An empty action label offers no button, so an empty state with no next step does not show a dead control.
6. Inaccurate status is harmful (NN/g), so the default copy states only what the preset knows: nothing is here yet.
7. The md container breakpoint (640 px) centres the content and adds padding; the 44 by 44 px button minimum applies at
   every width.

## Conflict and choice

- Generic label ("Empty") versus a title that says what is empty: the title is used as the section name (NN/g explains
  why the list is empty). Choice: the section is named by its heading.
- Action always shown versus none when there is no next step: choice is no button for an empty action label, so no dead
  control is shown.

## Comparable systems surveyed

- NN/g (fetched and quoted). Earlier records also cited UX4G, UX Planet and ux.center from snippets; those URLs were not
  re-checked in this pass and are not cited here.

## Applicable states

- Default: a title, a reason, and an action.
- Without action: the title and reason only.
- Disabled, invalid, loading, error: not applicable; an empty state has no input and no pending or failed result.

## Gaps (named, not closed)

- Only one design-system source (NN/g) is quoted; a second source on empty-state copy is not retrieved in this pass.
- The copy in the default story is a placeholder for the host's real domain text.
- Layout and contrast across both themes are verified in the cross-engine and contrast passes, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 1 of 1 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
