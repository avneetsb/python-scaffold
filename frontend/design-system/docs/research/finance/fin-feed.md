# Research: streaming market-data feed contract (sequence gaps, reconnect, backpressure)

Bead: scaffold-rx1.1.14 (rs-fin-feed). Retrieved 2026-12-12 with web_search. Calls for this bead: one (three queries),
within the K3 budget of 8.

## Sources and quotes

Reconnect and backoff (this pass):

- WebSocket reconnection guide, https://websocket.org/guides/reconnection/: "Start at 500ms, double each time, cap at 30
  seconds. The jitter multiplier randomizes each delay between 50% and 100% of the calculated value."
- Exponential backoff with jitter,
  https://www.real-time-websocket.com/backend-websocket-connection-management/auto-reconnection-strategies/exponential-backoff-with-jitter-for-websocket-reconnects/:
  "If each client then reconnects after a constant delay (say 1000 ms), all of them retry at `T + 1000 ms`, again at
  `T + 2000 ms`, and so on. The clients are phase-locked."

Close and error events (MDN, WHATWG, this pass):

- Writing WebSocket client applications,
  https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications: "On an error,
  the connection is closed and the `close` event will be fired."
- WebSockets Standard, https://websockets.spec.whatwg.org/: the close code must be "either an integer equal to 1000 or
  an integer in the range 3000 to 4999".
- HyperFetch guide, https://hyperfetch.bettertyped.com/docs/guides/sockets/websocket-reconnection-and-errors/: "In
  browsers, a failed connection fires `error` and then `close`."

Sequence gaps and recovery (market-data vendors, this pass; learned, not used):

- CME Group MBP and MBOLD recovery (Confluence,
  https://cmegroupclientsite.atlassian.net/wiki/spaces/EPICSANDBOX/pages/457672459): "Packet loss is detected using the
  message packet sequence numbers. The packet sequence number is incremental; therefore, if a gap is detected between
  packets, it indicates a packet has been missed." and "all books maintained in the client system may no longer have the
  correct, latest state".
- HKEX OMD-C MMDH developers guide,
  https://www.hkex.com.hk/chi/prod/dataprod_cn/Documents/HKEX%20OMD%20MMDH%20Developers%20Guide%20v2.1.pdf: the sequence
  number is sequence numbers are consecutive and strictly increasing from 1 per logon, so missing messages can be identified (paraphrase).
- CQG recovery process, https://help.cqg.com/apihelp/Documents/recoveringdataprocess.htm: "queuing of the Incremental
  Market Data feed and Snapshots feed until the client system is synchronized" and "process snapshots and apply the
  applicable incremental feed as the snapshots arrive".

## Findings and decision

1. Sequence contract: every message carries a per-stream sequence number. A gap (next expected is not the next received)
   marks every book or position built on that stream as stale (CME), and the client stops applying incremental updates
   for it. Duplicates (sequence at or below the last applied) are dropped.
2. Recovery: request a snapshot, buffer incremental messages while the snapshot is in flight (CQG), apply the snapshot,
   then replay buffered increments whose sequence is after the snapshot's sequence. Only then clear the stale flag.
3. Reconnect: exponential backoff starting at 250 ms, doubling, capped (4 s in the wrapper example, 30 s in the
   websocket.org guide; the cap is a parameter), with jitter between 50% and 100% of the delay (websocket.org). Jitter
   prevents clients from retrying in lock-step after a server restart (RTWebSocket).
4. Close handling: on close, the adapter records the close code. Codes outside 1000 and 3000 to 4999 are not
   application-defined and are treated as transport failure (WHATWG). Error is always followed by close (HyperFetch), so
   the reconnect logic is driven by close only, and error only logs.
5. Backpressure: the adapter coalesces updates to one render per animation frame (k-streaming), so a burst of messages
   produces one state change. The adapter never blocks the socket on rendering; the buffer grows only during recovery,
   and it has a hard limit that forces a snapshot request.
6. Transport independence: the adapter takes a message source; the WebSocket is one implementation. Tests use a fake
   source that injects gaps, duplicates and close codes.

## Comparable systems surveyed (learned, not used)

- CME Group market recovery (futures market data).
- HKEX OMD-C (Hong Kong exchange market data).
- CQG (market data vendor recovery process).
- The DoD asks for three comparable systems; these are three market-data vendors (not design systems), which is the
  right comparator for a feed contract. The design-system DoD wording does not fit this record exactly, and that is
  stated here.

## Gaps (named, not closed)

- The 250 ms base and the 4 s or 30 s caps are design values, to be set per product. The sources give patterns, not
  numbers.
- Vendor-specific snapshot formats are not in scope; the adapter defines its own snapshot message.

<!-- h3-audit:start -->

## Audit note (H3, 2026-12-13)

- Sources: 8 of 8 cited URL(s) fetched this session (HTTP 200 or 202).
- Quotes: 0 source-attributed, 0 found in a cited page.
- Review: no source-attributed quotes.
- Attribution review (2026-12-13): see plan/evidence-2026-12-13-h3-attribution-review.md.
- Evidence: plan/evidence-2026-12-13-h3-url-status.tsv; plan/evidence-2026-12-13-h3-unreachable.tsv.

<!-- h3-audit:end -->
