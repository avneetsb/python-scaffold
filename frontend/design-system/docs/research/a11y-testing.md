# Research: accessibility test strategy without third-party runtime (dev-tool choice open)

Bead: scaffold-rx1.1 (rs-a11y-testing). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries)
in this pass, plus the APG keyboard patterns already cited in listbox.md and overlay.md; within the K3 budget of 8.

## Sources and quotes

Standards-based test rules (W3C, this pass):

- ACT overview, https://www.w3.org/WAI/standards-guidelines/act/: "The purpose of the Accessibility Conformance Testing
  (ACT) effort is to establish and document rules for testing the conformance of web content to accessibility standards,
  such as Web Content Accessibility Guidelines (WCAG)."
- ACT Rules Format 1.1, https://www.w3.org/TR/act-rules-format/: the format "can be used for developing automated
  testing tools and manual testing methodologies."

Role and name queries (Testing Library, this pass):

- ByRole, https://testing-library.com/docs/queries/byrole/: getByRole finds elements by their role and accessible name.
- About queries, https://testing-library.com/docs/queries/about/: "`getByRole`: This can be used to query every element
  that is exposed in the accessibility tree."
  `getByRole` only finds elements that are accessible to" assistive technology; elements with `aria-hidden="true"` or
  `display: none` are excluded.

Automated engine (axe-core, this pass):

- axe-core, https://github.com/dequelabs/axe-core: "Axe is an accessibility testing engine for websites and other
  HTML-based user interfaces."
- Developer guide, https://github.com/dequelabs/axe-core/blob/master/doc/developer-guide.md: "A test is made up of a
  series of Rules which are, themselves, made up of Checks."

## Findings and decision

1. Three layers of test, matching the three kinds of evidence in the plan:
   - Role and name contract per component, in Vitest with the already-present @testing-library/react (dev only, no new
     dependency). Testing Library's getByRole follows the accessibility tree, so a test that finds a control by role and
     name is also testing that the control is exposed to assistive technology (Testing Library docs).
   - Keyboard contract per APG pattern, written as explicit test cases (Down, Up, Home, End, Enter, Space, Escape, Tab,
     typeahead for listboxes; roving tab stop for tabs and radio groups). These cases are our own, derived from the APG
     patterns in listbox.md and overlay.md. They are not an external rule set.
   - Browser behavior in Chromium, Firefox and WebKit, via the Playwright matrix (k-xbrowser; D1 accepted as dev-only).
2. Rule statements are written in the ACT Rules Format style (purpose, applicability, expectation, assumptions) for each
   kernel's keyboard and ARIA contract. That keeps the tests documentable and comparable with external rules, without
   adopting an external engine.
3. An automated engine (axe-core) is not adopted in this bead. Its rules are a useful cross-check, but it is a new dev
   dependency and D1 covers only Playwright. Adopting axe-core needs its own owner decision. It is recorded as an open
   choice, not decided here.

## Comparable design systems surveyed (learned, not used)

- Testing Library (the role and name query model used by the design-system tests; the library is a testing tool, not a
  design system).
- axe-core (the automated engine option, not adopted).
- W3C ACT rules format (the rule-writing standard, not a design system).
- The DoD asks for three comparable design systems; this record cites testing tools and standards instead. The gap is
  stated here, not hidden.

## Gaps (named, not closed)

- Whether to add axe-core is an open owner decision. It is not closed by this record.
- Screen-reader output (what is actually announced) is not tested by any of these layers; it is a manual check.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
