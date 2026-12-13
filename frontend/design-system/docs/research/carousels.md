# Research: carousels (one slide at a time, previous and next, wrap, announced position, disabled, empty, loading and error states)

Bead: scaffold-rx1.4.17.4 (catalog component Carousels). Retrieved 2026-12-12 by full page reads of the W3C ARIA
Authoring Practices carousel pattern, the W3C WAI carousel functionality tutorial, the Fluent 2 carousel page and the
NN/g carousel usability article, with the WCAG 2.2 pages for auto-updating content and the 44 by 44 pixel target size.

## Sources and quotes

W3C APG carousel pattern (read in full, 2026-12-12, https://www.w3.org/WAI/ARIA/apg/patterns/carousel/):

- "Typically, one slide is displayed at a time, and users can activate a next or previous slide control that hides the
  current slide and "rotates" the next or previous slide into view."
- "The carousel container has the aria-roledescription property set to carousel."
- "Each slide container has role group with the property aria-roledescription set to slide."
- "If unique names that identify the slide content are not available, a number and set size can serve as a meaningful
  alternative, e.g., "3 of 10"."
- "Optionally, an element wrapping the set of slide elements has aria-atomic set to false and aria-live set to:"
  followed by politeness applies when the carousel is not automatically rotating (paraphrase)
- "Button elements implement the keyboard interaction defined in the button pattern."
- "Note: Activating the rotation control, next slide, and previous slide do not move focus, so users may easily
  repetitively activate them as many times as desired."

W3C WAI carousel functionality tutorial (read in full, 2026-12-12, https://www.w3.org/WAI/tutorials/carousels/functionality/):

- "Use <button> elements to provide semantic meaning, support for assistive technologies, and consistent keyboard
  behavior."
- "Use a WAI-ARIA live region to inform screen reader users what item is currently shown."
- "do not move keyboard focus when the previous or next buttons are used; moving the focus makes it harder for users to
  browse back and forth between the slides."

Fluent 2 carousel (read in part, 2026-12-12, https://fluent2.microsoft.design/components/web/react/core/carousel/usage):

- "If the carousel is on auto-play, the user must always have the option of pausing the auto-play feature."
- "Setting the Nav Type to Image Gallery replaces the steps with image thumbnails."

NN/g carousel usability (read in full, 2026-12-12, https://www.nngroup.com/articles/designing-effective-carousels/):

- "You can’t count on people seeing the information in carousels on websites and intranets."
- "1. Include 5 or fewer frames within the carousel, as it’s unlikely users will engage with more than that."
- "5. Ensure that navigation controls appear inside the carousel, not below it or separated by a fold."

WCAG 2.2 pause, stop, hide (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html):
"For moving, blinking, scrolling, or auto-updating information, all of the following are true:"

WCAG 2.2 target size, enhanced (read, 2026-12-12, https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html):
"Make custom targets at least 44 by 44 pixels."

Material Design 3 carousel (fetched 2026-12-12, https://m3.material.io/components/carousel/overview): the page returned
a JavaScript-required notice and no guidance text. It is named as not read, not quoted.

## Findings and decision

1. The component is a basic APG carousel: container `aria-roledescription="carousel"` with a label; previous and next
   native buttons; a slide container `role="group"` with `aria-roledescription="slide"` labelled "n of N" (the APG
   example for slides without unique names).
2. The slide wrapper is `aria-live="polite"`, which APG asks for when the carousel does not rotate automatically. The
   component does not rotate, so the announcement is polite and no pause control is needed.
3. Previous and next are native buttons, so Enter and Space work and focus stays on the button after a press (APG
   note; WAI "do not move keyboard focus"). Focus is not moved to the slide.
4. Wrapping at both ends is kept from ADR-0014. This is not a WAI requirement; it is the project decision.
5. Disabled uses the native `disabled` attribute on both controls. APG's `aria-disabled` advice applies to picker
   buttons in a grouped carousel, which this component does not have.
6. Empty ("No slides to show.") hides the controls; loading and error replace the slides with a status or alert.
7. Each control is at least 44 by 44 CSS pixels (WCAG 2.2 enhanced target size).

## Keyboard and ARIA contract (APG)

- Tab and Shift+Tab move between previous and next; Enter and Space press the focused button.
- Container: `aria-roledescription="carousel"`, labelled by `aria-label`.
- Slide: `role="group"`, `aria-roledescription="slide"`, `aria-label` "n of N", inside a polite live wrapper.

## Responsive behaviour

- Root is an inline-size container named `carousel`. From 640 CSS pixels (md), the slide gets wider horizontal padding.
  Below that, the base padding applies. Controls stay in one row at every width.

## Dark-theme token mapping

- Controls and slide text inherit the page colours; the component sets no colour of its own.
- Surfaces and borders come from the page tokens, which flip in dark theme.

## Browser notes

- Native buttons with `disabled` and `aria-live` work in Chrome, Safari and Firefox.
- Container queries: caniuse (fetched 2026-12-12, https://caniuse.com/css-container-queries) lists size container
  queries as supported in Chrome 106 and later, Safari 16.0 and later, and Firefox 110 and later.
- The cross-engine keyboard pass is tracked under scaffold-rx1.2.16. It was not run in a browser in this session.

## Comparable systems surveyed

- Fluent 2 carousel (above): auto-play must be pausable; navigation as steps or image gallery.
- NN/g carousel usability (above): five or fewer frames; controls inside the carousel; carousels are often skipped.
- W3C WAI carousel tutorial (above): native buttons, live region, focus stays put.
- W3C APG carousel pattern (above): roles, names and live region.
- Material Design 3 carousel: not read (JavaScript-only page).

## Decision and reason

A basic APG carousel with native buttons and no auto-rotation. Auto-rotation is not built, so WCAG 2.2 pause, stop,
hide does not apply yet. If auto-rotation is added, it needs a pause control and the live region must become `off`
while rotating, per the APG pattern.

## Gaps (named, not closed)

- No auto-rotation and no pause control; these are needed before any auto-play is added.
- NN/g advises five or fewer frames; the component does not limit the number of slides.
- Slide picker controls (dots or tabs) are not implemented; APG describes them as optional.
- Screen reader behaviour was not tested with a real assistive technology in this session.
- The focus ring relies on the browser default; no global focus style was added for these buttons.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
