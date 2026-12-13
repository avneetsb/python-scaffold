# Research: feed status indicator (live, reconnecting, disconnected; sequence gaps and reconnect backoff)

Bead: scaffold-rx1.5.2.8 (catalog component Feed status indicator). Retrieved 2026-12-12: each page below was fetched in
full with curl and its text extracted; every quote is checked verbatim against that extracted text.

## Sources and quotes

- RTWebSocket, exponential backoff with jitter
  (https://www.real-time-websocket.com/backend-websocket-connection-management/auto-reconnection-strategies/exponential-backoff-with-jitter-for-websocket-reconnects/):
  "delay = min(base * 2^n, cap)" and "With base = 500 ms and cap = 30 s".
- CQG, recovering data process (https://help.cqg.com/apihelp/Documents/recoveringdataprocess.htm): "Identify which messages
  have been missed (tag 34-MsgSeqNum)."
- W3C WCAG 2.2, Status Messages (https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): status messages "can be
  presented to the user by assistive technologies without receiving focus".
- MDN, status role (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role): "The status
  role defines a live region containing advisory information for the user that is not important enough to be an alert."
- W3C WCAG 2.2, Use of Color (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html): "Color is not used as the only
  visual means of conveying information".

## Systems surveyed (learned, not used)

- The RTWebSocket article and the CQG recovery guide are the two protocol references: one for reconnect timing, one for
  sequence recovery. The DoD asks for three design systems; a feed status is a protocol concern more than a visual one, so
  the deviation is stated here. No code is copied.

## Findings and decision

1. The sequence numbers are replayed through the feed contract in finance/feed. A message is accepted, a duplicate is
   counted and ignored, and a jump records the missing range. CQG names the missing messages by sequence number as the
   first recovery step.
2. A gap is named as a range and the reader is told to recover with a snapshot before applying updates. The preset does not
   apply updates; it reports the state.
3. The reconnect delay is the deterministic backoff of the contract: min(base times 2 to the attempt, cap), with base 500 ms
   and cap 30 s (RTWebSocket). The attempt is counted from 0 and shown as attempt n plus one. Jitter is the transport's
   choice, so the preset shows the base delay only.
4. The state is written in words (Live, Reconnecting, Disconnected). The colored dot is decoration with aria-hidden, so
   color is not the only cue (WCAG Use of Color).
5. The status is a role status region, which announces advisory information without moving focus (WCAG Status Messages,
   MDN status role). The state text is what it announces.

## States

Default is live, with the last sequence number. Gap and duplicate shows a missing sequence and an ignored duplicate.
Reconnecting shows the retry delay for the attempt. Disconnected shows the state in words only.

## Keyboard and ARIA

The indicator has no control. The region is named by the label; the state is in a role status paragraph; the list of
details is a plain list. The dot is hidden from assistive technology.

## Responsive behavior

The root is an inline-size container named "feed-status-indicator". From the md breakpoint (640px) the list gap grows from
space-2 to space-3. Items wrap and each keeps a 44px minimum height.

## Dark-theme token mapping

The dot uses semantic tokens for success, warning and danger, and the state word carries the meaning. The text uses
--ds-text and --ds-text-muted. The light and dark stories cover both themes.

## Browser notes

- caniuse, CSS container queries (https://caniuse.com/css-container-queries): "Size queries in Container Queries provide a
  way to query the size of a container, and conditionally apply CSS to the content of that container." Below the supported
  versions the larger gap stays at the base value.
- Chrome, Safari and Firefox were not run in a browser in this session; cross-engine behavior belongs to the browser
  matrix pass (plan D6).

## Gaps (named, not closed)

- The preset replays a list of sequence numbers. A live feed needs the adapter to call it per message; that wiring is not
  built.
- A sequence number that is not a positive integer throws, as the contract does. The caller must validate input at the
  boundary.
- Jitter is not shown; the transport adds it and the displayed delay is the base schedule.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 6 of 6 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
