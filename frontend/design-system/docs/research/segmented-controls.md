# Research: segmented controls (radiogroup and radio roles, arrow keys, aria-checked, label and error association)

Bead: scaffold-rx1.4.7.14 (catalog component Segmented Controls). Retrieved 2026-12-12: one full page read (Wayflyer
segmented control accessibility) and one browser search (five results, snippets only), within the K3 budget.

## Sources and quotes

Wayflyer design system, segmented control accessibility (read in full, 2026-12-12,
https://design.wayflyer.com/latest/design-system/components/segmented-control/accessibility-jCfxPxdg):

- "Tab / Shift+Tab: moves focus to and from the segmented control." "Arrow keys: moves focus between segment options
  within the control." "Enter / Space: selects the focused segment option."
- "The control must have a visible label or aria-label describing what is being selected."
- "Error messages must be programmatically associated with the control via aria-describedby."
- "Role: radiogroup for the container and radio for each segment option. These roles reflect the single-select
  behavior."
- "Selected state: aria-checked="true" on the active option, aria-checked="false" on all others."
- "Selected option must meet WCAG AA contrast: 4.5:1 for label text against its background."

Search snippets (2026-12-12, not read in full):

- GitLab Pajamas segmented control, https://design.gitlab.com/components/segmented-control: "A segmented control allows
  users to choose one out of a range of available options. It is a button group of equal options where only one can be
  ..."
- Nord segmented control, https://nordhealth.design/components/segmented-control: "A segmented control presents a small
  set of mutually exclusive options side by side, like a compact radio group."
- Cloudscape segmented control, https://cloudscape.design/components/segmented-control/?tabId=usage: "A segmented
  control consists of two to three segments, each of which functions as a mutually exclusive button."
- Adobe Spectrum segmented control, https://spectrum.adobe.com/web/rsp/components/segmented-control: "display a group of
  buttons where only one can be selected at a time."

## Findings and decision

1. A segmented control is a single-select group of equal options, like a compact radio group (Nord, GitLab).
2. The container is `radiogroup` and each option is `radio` with `aria-checked` (Wayflyer).
3. Arrow keys move between options; Tab enters and leaves the control (Wayflyer).
4. A visible or `aria-label` names the control; errors are linked by `aria-describedby` (Wayflyer).
5. Selected-option text meets 4.5:1 contrast (Wayflyer).

## Conflict and choice

- Button group with `aria-pressed` (GitLab, Spectrum) versus radio roles (Wayflyer, Nord): the radio model matches
  single selection. Choice: radiogroup and radio with `aria-checked`, as the Wayflyer page states; the two-to-three
  segment limit (Cloudscape) is a design guideline and is not enforced in code.

## Comparable systems surveyed

- Wayflyer (read in full), GitLab Pajamas, Nord, Cloudscape, Adobe Spectrum (snippets).

## Gaps (named, not closed)

- Four of the five sources were snippets only.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).
