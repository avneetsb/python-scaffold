# Research: time and session kernel (IANA zones, exchange session windows, Intl dates)

Bead: scaffold-rx1.2.14 (kernel time.ts). Retrieved 2026-12-12 with web_search. Calls for this record: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Time zone data (this pass; learned, not used):

- IANA tz database, https://data.iana.org/time-zones/tzdb-2025a/tz-link.html: the database "is updated periodically to reflect
  changes made by political bodies to time zone boundaries and daylight saving rules."
- Alex Rel, https://alexrel.com/snippets/javascript-dates-and-timezones: "Intl.DateTimeFormat accepts a timeZone option and does the
  whole job, including the historical rules" and daylight-saving rules are political rather than physical, so any hardcoded offset will
  eventually expire (paraphrase)
- MDN resolvedOptions, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/resolvedOptions:
  "The default is the runtime's default time zone."

Exchange sessions (this pass; learned, not used):

Sessions are stated in the venue's local time with an IANA zone.

- OnSubmit market hours, https://www.onsubmit.io/guides/world-stock-market-hours-timezones/: use "an IANA identifier such as America/New_York rather
  than a fixed abbreviation or UTC offset. IANA rules apply the offset appropriate to the selected date."
- Stock Market Hours, https://stock-market-hours.com/stock-market-hours-by-time-zone: "When two regions change daylight-saving time on different
  weekends, the converted opening can move by one hour for a few weeks."

Parsing parts (this pass; learned, not used):

- MDN formatToParts, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts:
  the method "returns an array of objects representing each part of the formatted string ... useful for building custom strings from the
  locale-specific tokens."

## Findings and decision

1. Zones (time-zone bead): sessions are stored in the exchange's own IANA zone, never as a fixed UTC offset (OnSubmit, Stretus). The
   engine's tz data applies the offset for the actual date, because DST rules change (IANA, Alex Rel).
2. Local time (time-session bead): an instant is converted with Intl.DateTimeFormat and timeZone, and the weekday and minute are read from
   formatToParts rather than by string slicing (MDN). The time zone default is never relied on; it is always passed (MDN resolvedOptions).
3. Opening times (time-session bead): a session's local opening is fixed, but its UTC equivalent can move for a few weeks each year when two
   zones switch on different dates (Stock Market Hours). Tests fix the winter and summer cases separately.
4. Labels (time-session bead): labels show the zone name, so a user reads the session in the exchange's time (IANA via Intl).

## Comparable systems surveyed (learned, not used)

- IANA tzdb, MDN (platform API); Alex Rel (engineering note); Stretus and OnSubmit (exchange hours); Stock Market Hours (hours reference). These
  are data references and platform documentation, the right comparators for a time kernel. None is a design system; the deviation is stated here.

## Gaps (named, not closed)

- Daylight-saving transition days are not tested separately in time.test.ts; the winter and summer fixtures cover the offset difference only.
- Exchange holidays are not modeled; the session calendar in the instrument module has no holiday list.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
