# Research: action menus (kebab or meatball trigger, labeled, keyboard and screen-reader access, no hidden one or two actions)

Bead: scaffold-rx1.4.7.4 (catalog component Action Menus). Retrieved 2026-12-12: one full page read (NN/g Designing
Effective Contextual Menus) and search snippets, within the K3 budget.

## Sources and quotes

NN/g Designing Effective Contextual Menus: 10 Guidelines (read in full, 2026-12-12,
https://www.nngroup.com/articles/contextual-menus-guidelines/):

- "Use Contextual Menus for Secondary, Noncritical Actions"; "Don't: Hide essential, high-frequency actions behind an
  extra tap or click."
- "Ensure Contextual-Menu-Icon Visibility with Sufficient Size and Contrast" and "Don't: Tuck them away in hover-only
  states".
- "Use Tooltips or Labels to Clarify Ambiguous Contextual-Menu Icons ... Don't ... rely on ambiguous labels such as
  Options, or worse, use literal labels like Ellipses".
- "Use Contextual-Menu Icons for Showing Actions, Not Expanding Content".
- "Avoid Using Contextual Menus for One (Or Very Few) Action(s)"; "don't make users hunt for those actions behind an
  icon".
- "Make Contextual Menus Keyboard and Screen Reader Accessible ... Don't: Design menus that are accessible only by
  clicking or tapping."
- "Kebab and meatball icons ... were generally recognized to mean 'more options' or 'other actions'"; "users often had
  little idea what specific options were hidden ... because they have low information scent".

Search snippets (2026-12-12, not read in full):

- Carbon menu buttons, https://www.carbondesignsystem.com/building-blocks/core/components/menu-buttons: "The overflow
  icon can be customized to align with the product's requirements."
- saasui.design overflow actions, https://www.saasui.design/blog/saas-context-menu-overflow-actions-ux-patterns: "what
  belongs in the ..." (overflow menu contents, snippet only).
- UI Terms overflow menu, https://uiterms.com/overflow-menu/: the kebab, meatball or three-dots overflow menu, and when
  to hide actions behind one.

## Findings and decision

1. The overflow trigger is a button with a visible or accessible label naming the actions (for example "Post actions");
   a bare "..." or "Options" is not enough (NN/g).
2. Contents are secondary actions only; a destructive or frequent action is shown directly (NN/g).
3. One or two actions are shown inline, not behind the trigger (NN/g).
4. The trigger is visible without hover and has enough size and contrast (NN/g).
5. Keyboard and screen-reader access: opened and navigated with keys, not pointer only (NN/g; the menu roles are the
   ones in context-menus.md).

## Conflict and choice

- Icon-only trigger (common, lower cost) versus a labeled trigger (NN/g): the labeled trigger keeps the action set
  discoverable. Choice: the trigger is a button with a text or accessible name (the icon is decorative) and the action
  set is named.

## Comparable systems surveyed

- NN/g (read in full), Carbon Design System, saasui.design, UI Terms (snippets for the last three).

## Gaps (named, not closed)

- The saasui and UI Terms pages were not read in full.
- The destructive-action confirmation is a separate pattern not shipped here.
- Container-query responsiveness (R6) deferred for family 4.7 (named gap, agreed with the operator).

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 4 of 4 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
