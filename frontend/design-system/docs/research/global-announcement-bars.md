# Research: global announcement bars (labeled region, dismiss as a named button, not obscuring focus, persistent until dismissed)

Bead: scaffold-rx1.4.8.4 (catalog component Global Announcement Bars). Retrieved 2026-12-12: one browser search (five
results, snippets only); no full page read. Within the K3 budget.

## Sources and quotes

Search snippets (2026-12-12, not read in full):

- accessibility.build notifications, https://accessibility.build/guides/accessible-notifications: "An alert banner is
  persistent and sits in the flow of the page until dismissed or resolved."
- GetWCAG accessibility guide, https://getwcag.com/en/accessibility-guide: "The banner landmark identifies site-wide
  header content. If keyboard focus cannot enter and operate embedded content, users lose access to that functionality."
- Brandstory 2026 accessibility guide, https://brandstory.in/blogs/website-accessibility-guide-2026/: "Sticky headers,
  cookie banners and chat widgets must not completely hide the keyboard-focused element." (cites WCAG 2.4.12, Focus Not
  Obscured.)
- Chrome accessibility guidelines,
  https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessibility: "covering semantic HTML,
  focus management, forms, media, and testing" (scope only).

## Findings and decision

1. A site-wide announcement sits in the page flow until dismissed; it is a labeled region, not a modal
   (accessibility.build, GetWCAG).
2. The dismiss control is a real named button (shared rule with toast-notifications.md).
3. The bar must not hide the keyboard-focused element as the page scrolls (Brandstory, WCAG 2.4.12 as cited there).
4. Dismissal is reported to the caller; persistence across visits is outside the component (catalog rule).

## Conflict and choice

- A sticky bar versus a bar that scrolls with the page: the sticky form can obscure focus (Brandstory). Choice: the bar
  scrolls with the page by default; the sticky variant is not shipped.

## Comparable systems surveyed

- accessibility.build, GetWCAG, Brandstory, Chrome guidelines (snippets only).

## Gaps (named, not closed)

- No full page read; the 2.4.12 citation comes from a secondary guide and needs the W3C source before it is claimed.
- Persisted dismissal (remembering the choice) is not in the preset and is not claimed.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
