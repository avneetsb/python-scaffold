# Research: action lists (one button per action, disabled actions, empty, loading and error states)

Bead: scaffold-rx1.4.12.3 (catalog component Action lists). Retrieved 2026-12-12: full page reads of the W3C ARIA
Authoring Practices menu pattern, the Primer ActionList documentation and the Primer ActionMenu documentation, with the
WCAG 2.2 dragging page for the single-pointer rule, within the K3 budget.

## Sources and quotes

W3C ARIA APG menu pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/menu/):

- "Disabled menu items are focusable but cannot be activated."
- "When a menu item is disabled, aria-disabled is set to true".

Primer ActionList (read in full, 2026-12-12, https://primer.style/product/components/action-list/):

- "Items that are disabled can not be clicked, selected, or navigated to."
- "This is not called for disabled or inactive items."

Primer ActionMenu (read in part, 2026-12-12, https://primer.style/product/components/action-menu/):

- "ActionMenu is composed of ActionList and Overlay patterns used for quick actions and selections."

## Findings and decision

1. An action list is a list of buttons, each a single action, with the list named by `aria-label`. It is not a menu:
   there is no open or close state and no menu role.
2. A disabled action uses the native `disabled` attribute, so it cannot be clicked and is not in the tab order. Primer
   ActionList takes the same position ("can not be clicked, selected, or navigated to").
3. The APG menu pattern keeps disabled menu items focusable and uses `aria-disabled`, so a screen reader can discover
   them. This component is not a menu, so the menu rule is not applied. The gap is recorded below.
4. Each button is at least 44 by 44 CSS pixels (WCAG 2.2 enhanced target size).
5. No actions shows a sentence; loading and error use status and alert regions.

## Conflict and choice

- APG menu (focusable disabled items with `aria-disabled`) versus Primer ActionList (native disabled, not focusable).
  Choice: native `disabled`, because this is a button list, not a menu. If the list is later given menu semantics, the
  disabled rule must change to `aria-disabled` per the APG menu pattern.

## Responsive behaviour

- Root is an inline-size container named `alist`. From 640 CSS pixels (md), buttons get wider horizontal padding.

## Dark-theme token mapping

- Button text uses `--ds-text`; button surfaces use the surface tokens. Disabled text uses `--ds-text-subtle`.

## Browser notes

- Native `disabled` on buttons is supported in Chrome, Safari and Firefox.
- Container queries: caniuse first supported version is Chrome 106, Safari 16.0 and Firefox 110 (caniuse table,
  fetched 2026-12-12). Below those, the base padding applies.

## Comparable systems surveyed

- Primer (ActionList and ActionMenu, above).
- W3C APG menu (read in full, above).
- Atlassian menu usage (https://atlassian.design/components/menu/usage) was fetched but no quote is used; Carbon and
  Fluent 2 were not read for action lists in this session.

## Gaps (named, not closed)

- Carbon and Fluent 2 action-list guidance was not read for this component; Atlassian was fetched without a quote.
- The single-pointer rule for actions is met by buttons; no drag is involved here (see draggable-sortable-lists).
- Keyboard focus order in Safari and Firefox is verified in the cross-engine pass (scaffold-rx1.2.16).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
