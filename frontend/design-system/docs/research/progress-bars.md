# Research: progress bars (named progressbar, value in words, clamped value, container query)

Bead: scaffold-rx1.4.8.9 (catalog component Progress bars). Retrieved 2026-12-13: two pages fetched; each quoted line was
checked against the fetched text (W3C ARIA 1.2, NN/g Skeleton Screens 101).

## Sources and quotes

W3C ARIA 1.2, progressbar role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines
checked):

- `progressbar`: a widget "that displays the progress status for tasks that take a long time".
- `aria-valuenow` is set "unless that value is unknown (for example, on an indeterminate" progress bar.

NN/g Skeleton Screens 101 (https://www.nngroup.com/articles/skeleton-screens/; fetched 2026-12-13, quoted lines checked):

- "progress bars are strongly recommended for any page that takes longer that 10 seconds to load"

## Findings and decision

1. A progress bar is the right indicator for a task that takes a long time (ARIA 1.2 progressbar), and NN/g recommends it
   for any wait longer than about 10 seconds. The preset is for a known amount of progress.
2. The bar is a `progressbar` named by its label ("Upload progress" by default), with `aria-valuemin` 0, `aria-valuemax`
   100 and `aria-valuenow` set to the clamped percent. An indeterminate bar is a different preset (the spinner), since
   the value is then unknown.
3. The percent is also shown as text ("42%") and set as `aria-valuetext`, so the value is not carried by the bar length
   alone.
4. The value is clamped to 0 to 100, and a non-finite value counts as 0, so a bad input cannot overflow the bar.
5. A value of zero is the "not started" state; the bar shows an empty track and "0%".
6. The md container breakpoint (640 px) puts the bar and the percent on one row with the bar filling the width.

## Conflict and choice

- A bar with the percent as text versus the bar alone: the text is shown, since a bar length alone is hard to read.
- A bar for an unknown duration versus a spinner: NN/g and ARIA both tie a bar to a known amount of progress; an unknown
  duration uses the spinner.

## Comparable systems surveyed

- W3C ARIA 1.2 (fetched), NN/g Skeleton Screens 101 (fetched).

## Applicable states

- In progress: a value between 0 and 100 with the percent shown.
- Not started: a value of 0 (or a non-finite value).
- Complete: a value of 100.
- Disabled, invalid: not applicable; the bar reports progress and takes no input.
- Loading: the indeterminate spinner preset covers an unknown duration.
- Error: not applicable here; a failed task reports through the inline alert banner.

## Gaps (named, not closed)

- The bar does not announce each change; a host that wants live updates sets the value at its own pace.
- Colours and the track in both themes are verified in the contrast pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
