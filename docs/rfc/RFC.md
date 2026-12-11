# Requests for Comments (RFC)

This folder holds the Request-for-Comments documents for python-scaffold. An
RFC proposes a substantial change, gathers feedback, and records the outcome
before implementation.

## When to write an RFC

- A change that affects multiple services or libraries.
- A change to the fixed stack or the architecture rules.
- Anything where you want review before building.

Smaller, self-contained changes go straight to a pull request (tracked as a
bead). Architectural decisions are recorded as an [ADR](../adr/ADR.md).

## Index

| RFC | Title         | Status |
| --- | ------------- | ------ |
| —   | _no RFCs yet_ | —      |

## Process

1. Copy [RFC_TEMPLATE.md](RFC_TEMPLATE.md) to `NNNN-title.md`.
2. Draft the proposal, motivation, and alternatives.
3. Open a pull request and gather comments.
4. The maintainer accepts, rejects, or defers; record the outcome in the RFC.
5. Accepted RFCs that change architecture also get an [ADR](../adr/ADR.md).
