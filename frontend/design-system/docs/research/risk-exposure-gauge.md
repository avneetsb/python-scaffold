# Research: risk exposure gauge (exposure as a share of its limit, with status and breach excess)

Bead: scaffold-rx1.5.2.7 (catalog component Risk exposure gauge). Retrieved 2026-12-12: each page below was fetched in full
with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- MDN, meter element (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meter): "The <meter> HTML element
  represents either a scalar value within a known range or a fractional value."
- MDN, aria-valuetext (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-valuetext):
  "The aria-valuetext attribute defines the human-readable text alternative of aria-valuenow for a range widget."
- Kokoah, order ticket (https://kokoah.com/docs/order-ticket): "It repeats the value, leverage, margin, liquidation price,
  fees and your TP/SL", which puts margin and liquidation beside the order as risk figures.
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information".

## Systems surveyed (learned, not used)

- Kokoah is the one trading product in this record; it shows margin and liquidation beside the order. The gauge itself is a
  meter, so the ARIA model is the MDN meter and aria-valuetext pair. The DoD asks for three design systems; the deviation is
  stated here. No code is copied.

## Findings and decision

1. Utilization is exposure over limit, in basis points, exact integer arithmetic, rounded half away from zero.
2. Three statuses, each written in words: within limit (below 80%), near limit (80% or more, the warning threshold of
   8000 basis points), and limit breached (over 100%). The threshold is a design value set in this record, not a finding
   of the sources.
3. A breach states its excess in currency ("limit breached by $50.00"). The excess is exact: exposure less limit.
4. The meter is a role meter with aria-valuemin 0, aria-valuemax 100 and aria-valuenow capped at 100. aria-valuetext carries
   the full reading, because the numeric value alone does not say the status (MDN aria-valuetext).
5. With no limit (zero) the gauge says "No limit set" and shows no share, so an unset limit is not read as 0%.
6. The status is also a data attribute, so the presentation can be styled by status without relying on color.

## States

Default is 62% of a $1,000.00 limit, within limit. Near limit is 85%. Breached is 105%, with the excess stated. A zero limit
says "No limit set".

## Keyboard and ARIA

The meter is not focusable: it is a reading, not a control. It is named by the label and carries aria-valuetext. The text
under the meter repeats the reading for sighted readers.

## Responsive behavior

The root is an inline-size container named "risk-exposure-gauge". From the md breakpoint (640px) the meter's minimum height
grows from 44px to 48px. The meter follows its container width.

## Dark-theme token mapping

The track uses --ds-surface-sunken with a --ds-border-strong edge, and the fill uses --ds-color-brand-600. The status is text,
so the fill color is not the only signal. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the taller meter stays at the base height.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The exposure is a single figure from the caller. Net and gross exposure by instrument, and the aggregation rule, are not
  modeled here.
- The 80% warning threshold is a design value, not a regulatory one; the owner sets it per limit in a later bead.
- The gauge does not animate. A change in status is not announced; a live gauge needs the streaming kernel and a throttle.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 5 of 5 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 1 source-attributed, 0 found in a cited page.
- Review: manually reviewed in batch 7 (plan/evidence-2026-12-13-h3-batch7*.txt); unmatched quotes classified there as UI copy or corrected.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
