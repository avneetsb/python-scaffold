# Research: live value updates, flash without layout shift, frame coalescing

Bead: scaffold-rx1.1 (rs-streaming). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries) in
this pass, plus the MDN requestAnimationFrame quote from the chart research (canvas.md); within the K3 budget.

## Sources and quotes

Flashing limit (W3C WCAG 2.2 and NYU, this pass):

- SC 2.3.1, https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html: "Web pages do not contain
  anything that flashes more than three times in any one second period, or the flash is below the general flash and red
  flash thresholds."
- NYU testing standard, https://digitalaccessibility.nyu.edu/testing/sc231.html: "the safest assumption for content
  authors is to avoid all forms of flashing content, or to keep flashing frequency below 3 flashes per second (3Hz)."

Reduced motion (MDN and W3C, this pass):

- prefers-reduced-motion,
  https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion: available across
  browsers "since January 2020"; "Readers with vestibular motion disorders may wish to enable the reduce motion feature
  on their device before viewing the animation."
- Using media queries for accessibility,
  https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility: "Blinking and flashing
  animation can be problematic for people with cognitive concerns such as Attention Deficit Hyperactivity Disorder
  (ADHD)."
- WCAG technique C39, https://www.w3.org/WAI/WCAG22/Techniques/css/C39: the prefers-reduced-motion query is the
  technique for 2.3.3 Animation from Interactions.

Frame timing (MDN, from the chart research, canvas.md): requestAnimationFrame runs the callback before the next repaint,
and 60 fps is "once every 16.7ms" including scripting and paint.

Comparable design system (Carbon, this pass):

- Carbon motion, https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview: "Components do not
  animate by default."
- Carbon component guidelines,
  https://github.com/carbon-design-system/carbon-components-svelte/blob/master/COMPONENT_GUIDELINES.md: "Do not animate
  initial render, hydration, data updates (sort, filter, new rows) or decoration."
- Carbon reduced-motion starter, https://github.com/carbon-design-system/carbon/issues/24400: "When the user prefers
  reduced motion, movement, scale and pointer-tracking gradients are removed." and "The final state is always correct
  without animation."

## Findings and decision

1. Flash rule: a changed value may flash, but never more than three times per second per cell (WCAG 2.3.1). The kernel
   limits flashes per cell to one per 333 ms, and coalesces updates to one frame (requestAnimationFrame), so a burst of
   ticks produces one visible change, not many.
2. Opt-in, not default: Carbon's guidance is that data updates do not animate. The streaming kernel is therefore opt-in
   per component. Live tickers, order blotters and price ladders opt in; ordinary tables do not. This is a deliberate
   departure from Carbon for trading surfaces, recorded here so it can be reviewed.
3. No layout shift: the flash is a background tint or an outline on the value cell only. The cell keeps its box, so
   neighboring text does not move.
4. Reduced motion: under prefers-reduced-motion the tint is removed and the final state is shown at once. The change is
   still visible as a direction marker (up or down arrow, plus the sign), so color is not the only cue. That follows
   the COLOR_GUIDELINES rule that state is never conveyed by hue alone.
5. Final state always correct without animation (Carbon motion starter): the rendered value is set first, and the flash
   is a decoration on top of it.

## Comparable design systems surveyed (learned, not used)

- Carbon (motion overview, component guidelines, reduced-motion starter). Material 3 and Primer motion pages were not
  retrieved in this bead; the DoD asks for three, so this record has one. The gap is stated, not hidden.

## Gaps (named, not closed)

- The 333 ms interval and the one-frame coalescing are the kernel's design values. They are tested in k-streaming and
  measured in the perf gate, not proven by this record.
- The "prefers-reduced-motion" support rows per engine are in rs-browser.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
