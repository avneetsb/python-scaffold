# Research: global announcement bars (site-wide notice, named region, dismiss control, container query)

Bead: scaffold-rx1.4.8.4 (catalog component Global announcement bars). Retrieved 2026-12-13: two pages fetched; each
quoted line was checked against the fetched text (W3C ARIA 1.2, GOV.UK notification banner).

## Sources and quotes

W3C ARIA 1.2, region role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `region`: "A perceivable section containing content that is relevant to a specific, author-specified purpose and
  sufficiently important that users will likely want to be able to navigate to the section easily".

GOV.UK notification banner (https://design-system.service.gov.uk/components/notification-banner/; fetched 2026-12-13,
quoted lines checked):

- "Use a notification banner to tell the user about something they need to know about, but that's not directly related
  to the page content."

## Findings and decision

1. A site-wide notice is not part of the page content, which is the case the GOV.UK banner names. It is shown above the
   page and labelled as its own section.
2. The bar is a named `region` ("Announcement"), so assistive technology can find it by landmark. A region is used
   because the ARIA 1.2 definition makes a region the right role for a section the user may want to navigate to.
3. The bar does not take focus. Its dismiss control is named "Dismiss announcement", so it is distinct from other
   dismiss controls on the page.
4. Dismissing it hides the bar and reports the dismissal to the host through `onDismiss`.
5. A blank message renders nothing, so no empty region is announced.
6. The md container breakpoint (640 px) adds horizontal padding; the bar uses the brand surface token and the text token
   so light and dark themes keep their contrast.

## Conflict and choice

- A `banner` landmark versus a named `region`: a page banner landmark is reserved for site-wide header content; the
  notice is an announcement inside the page, so `region` with a name is used.
- Auto-hide versus persistent: the bar stays until dismissed; no timer is applied.

## Comparable systems surveyed

- W3C ARIA 1.2 (fetched), GOV.UK notification banner (fetched).

## Applicable states

- Default: one site-wide message with a dismiss control.
- Dismissed: the bar is hidden and the dismissal is reported.
- Empty: a blank message renders nothing.
- Disabled, invalid, loading, error: not applicable; the bar has no input and reports no result.

## Gaps (named, not closed)

- The bar does not store the dismissal between visits; persistence belongs to the host.
- Its placement above the page header is a layout decision for the host; this preset renders in place.
- Contrast of the brand surface in both themes is verified in the contrast pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
