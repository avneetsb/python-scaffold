# Research: maintenance banners (planned outage window, assertive alert, shown only inside the window, container query)

Bead: scaffold-rx1.4.8.8 (catalog component Maintenance banners). Retrieved 2026-12-13: two pages fetched; each quoted
line was checked against the fetched text (GOV.UK notification banner, W3C ARIA 1.2).

## Sources and quotes

GOV.UK notification banner (https://design-system.service.gov.uk/components/notification-banner/; fetched 2026-12-13,
quoted lines checked):

- "in an account-type service, the user might need to know that the service will be down for scheduled maintenance"

W3C ARIA 1.2, alert role (https://www.w3.org/TR/wai-aria-1.2/#progressbar; fetched 2026-12-13, quoted lines checked):

- `alert`: "A type of live region with important, and usually time-sensitive, information."

## Findings and decision

1. A planned outage is information the user needs before it happens (GOV.UK), so it is shown as a banner in the page.
2. The banner is an `alert`, because a service outage is important and time-sensitive (ARIA 1.2). It states the
   maintenance in words, so the message does not rely on colour.
3. The banner appears only inside the window: active from `start` up to, not including, `end` (`isInMaintenanceWindow`).
   Outside the window nothing is rendered, so no stale notice remains after the window ends.
4. The window is given by the host as numbers, so the preset does not format dates; a time display is the host's text.
5. The md container breakpoint (640 px) adds padding; the warning border uses the warning token and the text is the
   visible message.

## Conflict and choice

- An always-visible notice versus a window-only notice: a window-only notice is chosen, since a notice after the window
  is wrong (the window is the source of truth).
- An assertive alert versus a polite status: an outage is time-sensitive, so `alert` is used.

## Comparable systems surveyed

- GOV.UK notification banner (fetched), W3C ARIA 1.2 (fetched).

## Applicable states

- In window: the alert is shown.
- Outside window (before start or at and after end): nothing is rendered.
- Empty: outside the window is the empty state.
- Disabled, invalid, loading, error: not applicable; the banner is a notice with no input or pending result.

## Gaps (named, not closed)

- The banner does not show the start and end times; the host shows them in its own locale and time zone.
- The banner does not refresh itself as time passes; the host supplies `now`.
- Its appearance in both themes is verified in the contrast pass, not in jsdom.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 2 of 2 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
