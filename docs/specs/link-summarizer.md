# Spec: link summarizer

Status: draft (awaiting owner review; intake step 6 marks it accepted)
Owner: agents (dogfood, scaffold-ogp.11.1.1)
Slug: link-summarizer

Idea (one line, as given): "paste URLs, get summaries with approval".

## Problem

A person has a list of URLs they want summarised, and they want to approve each summary before it
is kept. Doing this by hand means opening every page, reading it, and writing a note. The
summaries must not be stored or shared before the person approves them.

## Users

A single signed-in person working in the scaffold's local stack. No public users, no authentication
flows in this spec (the scaffold is local-only, see the repository README).

## Outcomes

- The person submits one or more URLs and receives a summary for each.
- Each summary is shown as pending until the person approves or rejects it.
- Only approved summaries are persisted; rejected and pending ones are discarded on request.

## Non-goals

- Crawling beyond the submitted URLs.
- Summarising non-HTML content (PDFs, video, images).
- Multi-user sharing or export.

## Acceptance scenarios

- **Given** a reachable public web page, **When** the person submits its URL, **Then** a summary
  appears marked pending.
- **Given** a pending summary, **When** the person approves it, **Then** the summary is persisted
  and marked approved.
- **Given** a pending summary, **When** the person rejects it, **Then** it is discarded and never
  persisted.
- **Given** a URL that resolves to a private or loopback address, **When** the person submits it,
  **Then** the request is refused and no fetch is made.

## NFR budgets

- Summary for a single page returns within 30 seconds at the 95th percentile, measured by a load
  run over 20 sample pages.
- Fetched page body is capped at 2 MB; larger pages are refused.
- The summariser makes at most one model call per URL.

## Risks

| Risk                                          | Likelihood | Impact | Mitigation                                                                                        |
| --------------------------------------------- | ---------- | ------ | ------------------------------------------------------------------------------------------------- |
| Server-side request forgery to internal hosts | medium     | high   | Reuse the SSRF guard covered by `libs/scaffold-agent/tests/test_ssrf.py`; scenario 4 enforces it. |
| Summaries of pages the model cannot read well | medium     | low    | The pending/approve step is the human check.                                                      |
| Model endpoint unavailable                    | medium     | medium | Surface a retryable error; do not store partial output.                                           |

## Open questions with defaults

- **Question:** Should approved summaries be searchable? **Default:** no, storage only in this spec.
- **Question:** Keep rejected URLs in history? **Default:** no, discard on reject.
- **Question:** Which model serves the summaries? **Default:** the scaffold's configured LLM client
  (see `libs/scaffold-agent/tests/test_llm_client.py`), with no new provider.

[Back to the specs index](README.md)
