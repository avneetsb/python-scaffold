# Research: audit trail logs (who did what and when, filterable by person)

Bead: scaffold-rx1.4.19.3 (catalog component Audit trail logs). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- W3C APG, Table Pattern (https://www.w3.org/WAI/ARIA/apg/patterns/table/): "Like an HTML table element, a WAI-ARIA table is
  a static tabular structure containing one or more rows that each contain one or more cells; it is not an interactive
  widget."
- W3C WCAG 2.2, Labels or Instructions (https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html): "Labels or
  instructions are provided when content requires user input."
- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): "status messages can be
  programmatically determined through role or properties such that they can be presented to the user by assistive
  technologies without receiving focus".
- W3C WCAG 2.2, Target Size (Enhanced) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): "The size of
  the target for pointer inputs is at least 44 by 44 CSS pixels".
- W3C WCAG 2.2, Target Size (Minimum) (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): "The size of
  the target for pointer inputs is at least 24 by 24 CSS pixels".

## Systems surveyed (learned, not used)

- Carbon Design System, data table (https://carbondesignsystem.com/components/data-table/usage/): "Avoid placing data
  tables inside data tables or smaller containers where the information can feel cramped or needs truncation."
- GOV.UK Design System, summary list (https://design-system.service.gov.uk/components/summary-list/): "Use a summary list
  to summarise information, for example, a user’s responses at the end of a form."
- Atlassian Design System, components (https://atlassian.design/components/): "A dynamic table displays rows of data with
  built-in pagination, sorting, and re-ordering functionality."

No code is copied from any surveyed system.

## Findings and decision

1. The log is an ordered list (ol), newest first, one event per item: "who: what (time)". The APG table pattern would be
   the choice for column-by-column comparison; the log is read as sentences, and the existing tests and the filter
   contract use list items. The table alternative is recorded in Gaps.
2. The person filter is a labelled text field ("Filter by person"). Typing narrows the list (`auditFor`), case-insensitively
   and ignoring surrounding spaces. An empty filter keeps every event.
3. The count line ("Showing N of M events.") is a status region, so the change in what is shown is announced without moving
   focus (WCAG 4.1.3 status messages).
4. The filter's starting value is the `actor` prop; the reader can change it. Changing the prop later does not reset the
   field (state is set once).
5. The form has role search and prevents submit, so pressing Enter does not reload the page.

## States

Default shows the filter, the count and the ordered events, inside the region named by the label. Empty says "No audit
events recorded." and hides the filter. Filtering to no match shows "Showing 0 of N events." with no items. Loading is a
status region. Error is an alert region. Disabled disables the field and sets aria-disabled on the region.

## Keyboard and ARIA

- Tab moves focus to the filter field; typing filters the events. The field is a native text input, so the platform's
  own keys apply. Enter is consumed by the form and does nothing.
- The field is labelled "Filter by person" (WCAG 3.3.2). The region is named by the label; events are list items.
- The APG table pattern says a static table "is not an interactive widget"; this component is a list with one filter
  field, not a grid, so no grid keyboard contract (arrow keys between cells) applies.

## Responsive behaviour

The root is an inline-size container named "audit-trail-logs". From the md breakpoint (640px) the filter sits beside its
label in a row and grows to a 16rem minimum width. Below it, the field is full width. The field's minimum height is 44px at
every size, meeting the enhanced target size.

## Dark-theme token mapping

The field uses --ds-surface and --ds-border-strong for its border, and --ds-text for its text; the region uses the shared
DsSurface tokens. All flip under [data-theme="dark"]. Light, dark and disabled stories cover the states.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Support: Chrome
  106 to 158, Safari 16.0 to 27.1, Firefox 110 to 161. Below those versions the field stacks at full width, which is still
  usable.
- Chrome, Safari and Firefox were not run in a browser in this session; the browser matrix pass covers them (plan D6).

## Gaps (named, not closed)

- A table with sortable columns (APG table pattern, with aria-sort) is not built; the list is the chosen shape for now.
- The log is not virtualized; a long history needs the virtualized list kernel.
- The filter matches the person only, not the action or date range.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 9 of 9 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 1 found in a cited page.
- Review: all source-attributed quotes found in cited pages (automated).
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
